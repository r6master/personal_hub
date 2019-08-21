const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/files', passport.authenticate('jwt', { session: false }), async (req, res) => {
    let resource_type;
    const { type_id } = req.query;
    const data = await query.get_scenario_data();

    switch (type_id) {
      case 'be3cda23-f2cc-4c33-9e40-10a6ffac5977':
        resource_type = 'Resource.Image';
        break;
      case '9d3447fc-e4b5-4687-9f69-017cdee3a7b8':
        resource_type = 'Resource.Model';
        break;
      case '651dfce3-7412-4982-b4de-0fcf27036609':
        // If type is guide, fetch file list from scenario table
        const scenario_data = await query.get_scenario_list();
        return res.status(200).send(scenario_data.rows);
      default:
        return res.status(200).send(data.rows);
    }

    const file_list = data.rows.filter(data => data.resource_type === resource_type);
    return res.status(200).send(file_list);
  });
}