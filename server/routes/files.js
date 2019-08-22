const passport = require('passport');
const fs = require('fs');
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

  app.get('/api/files/download', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { type_id, id } = req.query;

    if (type_id === undefined) {
      return res.status(400).send('Please specify the type id of the file you want to download');
    }

    if (id === undefined) {
      return res.status(400).send('Please specify the id of the file you want to download');
    }

    const folder = `./files/${type_id}/${id}`;

    try {
      const file = await fs.readdirSync(folder, 'utf-8');

      if (file.length === 0) {
        return res.status(400).send('Folder is empty');
      }

      const path = `${folder}/${file[0]}`;
      return res.status(200).download(path);
    } catch (err) {
      return res.status(400).send('Folder not found. Please check the type id');
    }
  });
}