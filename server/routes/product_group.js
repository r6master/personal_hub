const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('products_group.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
    app.get('/api/product_info_group', AUTHENTICATE, async (req, res) => {
        try {
          //WIP : QUERY NEEDS TO BE UPDATED
          const request = await query.get_group_by_product_id(
            req.query.product_id
          );
    
          return res.status(200).send({is_success:true, groups:request.row, message:''});
        } catch (err) {
          return res.status(200).send({is_success:false, message:err.message});
        }
      });

    app.post('/api/product_info_group', AUTHENTICATE, async (req, res) => {
        const { product_id, groups } = req.body;
    
        try {
          await query.delete_product_group(product_id);
          groups.forEach(
            async (element) =>
              await query.create_product_group(product_id, element)
          );
          return res
            .status(201)
            .send({is_success:true, message: 'Product group has changed successfully' });
        } catch (err) {
          return res.status(200).send({is_success:false, message:err.message});
        }
      });
  };
  