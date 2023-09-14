const query = require('../query');
const logger = require('../utils/logger')('user_group.js');
const { AUTHENTICATE } = require('../services/authentication');

module.exports = app => {
  app.get('/api/user_group', AUTHENTICATE, async (req, res) => {
    try {
      const user_group = await query.get_user_by_group_id(
        req.query.group_id
      );
      return res.status(200).send({is_success:true, users:user_group.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/user_group', AUTHENTICATE, async (req, res) => {
    try{
        const {user_ids, group_id} = req.body
        // group_id가 array로 들어오면 
        // if(Array.isArray(group_id)){
        //     await query.create_multiple_user_groups(
        //         user_ids,
        //         group_id
        //       );
        // } else{
        //     await query.create_user_groups(
        //         user_ids,
        //         group_id
        //       );
        // }

        await query.create_user_groups(
            user_ids,
            group_id
          );

    return res.status(201).send({is_success:true, message:''});
    }catch(err){
    logger.error(`Error while assigning user: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }

    // try {
    //   const { email, group_id } = req.body;
    //   const user_data = await query.get_user_by_value('email', email);
    //   if (user_data.rowCount !== 1) {
    //     logger.info(`Email not found: ${email}`);
    //     return res.status(200).send({
    //       is_success:false,
    //       message: 'Error! User associated with that email is not found',
    //     });
    //   }

    //   const { id } = user_data.rows[0];
    //   const is_duplicate = await query.check_user_in_user_group(id, group_id);
    //   if (is_duplicate.rowCount === 1) {
    //     logger.info(`User already in the group: ${email}`);
    //     return res.status(200).send({
    //       is_success:false,
    //       message:
    //         'Error! The user associated with that email is already in the group',
    //     });
    //   }
    //   const new_user_group = await query.create_user_group(
    //     user_data.rows[0].id,
    //     group_id
    //   );
    //   const new_data = await query.get_user_group_data_by_id(
    //     new_user_group.rows[0].id
    //   );
    //   logger.info(`User assigned: ${JSON.stringify(req.body)}`);
    //   return res.status(201).send({is_success:true, users:new_data.rows[0], message:''});
    // } catch (err) {
    //   logger.error(`Error while assigning user: ${err}`);
    //   return res.status(200).send({is_success:false, message:err.message});
    // }
  });

  app.delete('/api/user_group', AUTHENTICATE, async (req, res) => {
    try {
      await query.remove_user_from_user_group(req.body.id);
      logger.info(`User removed: ${req.body.id}`);
      return res
        .status(200)
        .send({is_success:true, message: 'User has been removed from the group' });
    } catch (err) {
      logger.error(`Error while removing user: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/group_user', AUTHENTICATE, async (req, res) => {
    try{
        const {user_id, group_ids} = req.body
        //기존 그룹정보 삭제
        await query.remove_user_from_user_group_by_user_id(user_id);

        //새로운 그룹 정보 입력
        await query.assign_user_groups(
            user_id,
            group_ids
        );
        return res.status(201).send({is_success:true, message:''});
    }catch(err){
        logger.error(`Error while assigning user: ${err}`);
        return res.status(200).send({is_success:false, message:err.message});
    }
   });

   app.get('/api/group_user', AUTHENTICATE, async (req, res) => {
    try{
        const {user_id, company_id} = req.query
        // 사용자가 소속된 회사의 그룹정보 가져오기
        const groupResult = await query.get_group_list(company_id);
        
        // 사용자에게 할당된 그룹정보 가져오기
        const userResult = await query.get_user_group_data_by_user(user_id);

        return res.status(201).send({
            is_success: true, 
            result: {
                company_groups: groupResult.rows,
                user_groups: userResult.rows,
            },
            message:''
        });
    }catch(err){
        logger.error(`Error while assigning user: ${err}`);
        return res.status(200).send({is_success:false, message:err.message});
    }
   });
};
