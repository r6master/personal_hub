const query = require('../query');
const apiFilter = require("../utils/api_filter");
const storage = require('../utils/storage');
const logger = require('../utils/logger')('groups.js');
const { AUTHENTICATE } = require('../services/authentication');

module.exports = app => {
  app.get('/api/groups', AUTHENTICATE, async (req, res) => {
    let data;
    const { company_id } = req.query;
    
    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(200).send({is_success:false, message:'Unauthorized Route'});
    }

    try {
      data = await query.get_group_list(company_id);
      return res.status(200).send({is_success:true, groups:data.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/group', AUTHENTICATE, async (req, res) => {
    let data;
    const { id } = req.query;
    
    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(200).send({is_success:false, message:'Unauthorized Route'});
    }

    try {
      data = await query.get_group_info(id);

      return res.status(200).send({is_success:true, group:data.rows[0], message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/group', AUTHENTICATE, async (req, res) => {
    let { group_company_id, level, parent_id, name, description } = req.body;

    name = apiFilter.validateFilter(name);
    description = apiFilter.validateFilter(description);

    try {
      const data = await query.create_group(
        name,
        description,
        parent_id,
        level,
        group_company_id
      );
      logger.info(`Group item created: ${JSON.stringify(data.rows[0])}`);
      return res.status(201).send({is_success:true, group:data.rows[0], message:''});
    } catch (err) {
      logger.error(`Error while creating group item: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/group', AUTHENTICATE, async (req, res) => {
    const { id, name, description } = req.body;

    try {
      await query.update_group(id, name, description);
      logger.info(`Group info updated: ${JSON.stringify(req.body)}`);
      return res
        .status(201)
        .send({is_success:true, message: 'Group info has been successfully updated' });
    } catch (err) {
      logger.error(`Error while updating group item: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.delete('/api/group', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_group(req.body.id);
      logger.info(`Group item deleted: ${req.body.id}`);
      return res
        .status(201)
        .send({is_success:true, message: 'Group item has been deleted successfully' });
    } catch (err) {
      logger.error(`Error while deleting group item: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/group_info_guide', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_guide_by_group_id(
        req.query.group_id
      );
      return res.status(200).send({is_success:true, guides:request.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/group_info_resource', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_resource_by_group_id(
        req.query.group_id
      );
      return res.status(200).send({is_success:true, resources:request.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/group_info_user', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_user_by_group_id(
        req.query.group_id
      );

        await Promise.all(
            request.rows.map(async user => {
                    if(user.profile_url){
                        user.profile_url = await storage.convertResourceAddress(user.profile_url);
                        user.role_name= 'ss'
                    }
                  })
            )
    
      return res.status(200).send({is_success:true, users:request.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/group_hierarchy', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_hierarchy_by_group_id(
        req.query.group_id
      );
      return res.status(200).send({is_success:true, path:request.rows[0].path, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
