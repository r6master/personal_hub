const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('groups.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/groups', AUTHENTICATE, async (req, res) => {
    let data;
    const { company_id } = req.query;
    
    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      data = await query.get_group_list(company_id);
      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/group', AUTHENTICATE, async (req, res) => {
    let data;
    const { id } = req.query;
    
    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      data = await query.get_group_info(id);

      return res.status(200).send(data.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });


  app.post('/api/group', AUTHENTICATE, async (req, res) => {
    const { group_company_id, level, parent_id, name, description } = req.body;

    try {
      const data = await query.create_group(
        name,
        description,
        parent_id,
        level,
        group_company_id
      );
      logger.info(`Group item created: ${JSON.stringify(data.rows[0])}`);
      return res.status(201).send(data.rows[0]);
    } catch (err) {
      logger.error(`Error while creating group item: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.put('/api/group', AUTHENTICATE, async (req, res) => {
    const { id, name, description } = req.body;

    try {
      await query.update_group(id, name, description);
      logger.info(`Group info updated: ${JSON.stringify(req.body)}`);
      return res
        .status(201)
        .send({ message: 'Group info has been successfully updated' });
    } catch (err) {
      logger.error(`Error while updating group item: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.delete('/api/group', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_group(req.body.id);
      logger.info(`Group item deleted: ${req.body.id}`);
      return res
        .status(201)
        .send({ message: 'Group item has been deleted successfully' });
    } catch (err) {
      logger.error(`Error while deleting group item: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.get('/api/group_info_guide', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_guide_by_group_id(
        req.query.group_id
      );
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/group_info_resource', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_resource_by_group_id(
        req.query.group_id
      );
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/group_info_user', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_user_by_group_id(
        req.query.group_id
      );
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/group_hierarchy', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_hierarchy_by_group_id(
        req.query.group_id
      );
      return res.status(200).send(request.rows[0].path);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
