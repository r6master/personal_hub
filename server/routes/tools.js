const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/tools', AUTHENTICATE, async (_req, res) => {
    try {
      const tool_type = await query.get_tool_type();
      const tools = await query.get_tools();
      const data = tool_type.rows.map(type => ({
        ...type,
        tools: tools.rows.filter(({ type_id }) => type_id === type.id).map(tool => ({
          ...tool,
          type: type.title,
          url: type.resource_url
        }))
      }));

      return res.status(200).send({is_success:true, tools:data, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};