const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('products.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/products', AUTHENTICATE, async (req, res) => {
    let data;
    const { company_id } = req.query;
    
    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      data = await query.get_product_list(company_id);

      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/product', AUTHENTICATE, async (req, res) => {
    let data;
    const { id } = req.query;
    
    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      data = await query.get_product_info(id);

      return res.status(200).send(data.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });


  app.post('/api/product', AUTHENTICATE, async (req, res) => {
    const { product_company_id, level, parent_id, name, description } = req.body;

    try {
      const data = await query.create_product(
        name,
        description,
        parent_id,
        level,
        product_company_id
      );
      logger.info(`product item created: ${JSON.stringify(data.rows[0])}`);
      return res.status(201).send(data.rows[0]);
    } catch (err) {
      logger.error(`Error while creating product item: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.put('/api/product', AUTHENTICATE, async (req, res) => {
    const { id, name, description } = req.body;

    try {
      await query.update_product(id, name, description);
      logger.info(`product info updated: ${JSON.stringify(req.body)}`);
      return res
        .status(201)
        .send({ message: 'product info has been successfully updated' });
    } catch (err) {
      logger.error(`Error while updating product item: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.delete('/api/product', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_product(req.body.id);
      logger.info(`product item deleted: ${req.body.id}`);
      return res
        .status(201)
        .send({ message: 'product item has been deleted successfully' });
    } catch (err) {
      logger.error(`Error while deleting product item: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.get('/api/product_info_guide', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_guide_by_product_id(
        req.query.product_id
      );
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/product_info_resource', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_resource_by_product_id(
        req.query.product_id
      );
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/product_info_group', AUTHENTICATE, async (req, res) => {
    try {
      //WIP : QUERY NEEDS TO BE UPDATED
      const request = await query.get_group_by_product_id(
        req.query.product_id
      );

      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/product_hierarchy', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_hierarchy_by_product_id(
        req.query.product_id
      );
      return res.status(200).send(request.rows[0].path);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
