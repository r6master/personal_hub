const query = require('../query');
const fs = require('fs');
const mv = require('mv');
const multer = require('multer');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './files');
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage }).array('files');

module.exports = app => {
  app.get('/api/test', async (req, res) => {
    let resource_type;
    const { type_id } = req.query;
    const data = await query.get_resource_data();

    switch (type_id) {
      case 'be3cda23-f2cc-4c33-9e40-10a6ffac5977':
        resource_type = 'Resource.Image';
        break;
      case '9d3447fc-e4b5-4687-9f69-017cdee3a7b8':
        resource_type = 'Resource.Model';
        break;
      case '651dfce3-7412-4982-b4de-0fcf27036609':
        // If type is guide, fetch file list from scenario table
        const scenario_data = await query.get_scenario_data();
        return res.status(200).send(scenario_data.rows);
      default:
        return res.status(200).send(data.rows);
    }

    const file_list = data.rows.filter(data => data.resource_type === resource_type);
    return res.status(200).send(file_list);
  });

  app.post('/api/test/upload', (req, res) => {
    const { type_id } = req.query;

    upload(req, res, err => {
      // Send error if something goes wrong during uploading process
      if (err instanceof multer.MulterError) {
        return res.status(400).send(err);
      }

      // Send error if files have not been selected 
      if (req.files === undefined || req.files.length === 0) {
        return res.status(400).send({ message: 'You must select a file to upload' });
      }

      // If uploaded files are guide files, save each file's json data to db
      if (type_id === '651dfce3-7412-4982-b4de-0fcf27036609') {
        req.files.forEach(async ({ path }) => {
          try {
            const json_data = JSON.parse(fs.readFileSync(path, 'utf-8'));
            const { ID, TypeName, ClassName, Name } = json_data.Guide;
            const scenario_data = await query.save_scenario_data(ID, TypeName, ClassName, Name, 'isaac');

            // Delete scenario.json file from files folder since physical file is not needed
            await fs.unlinkSync(path);
            return res.status(201).send(scenario_data.rows);
          } catch (err) {
            return res.status(400).send(err);
          }
        });

        // If uploaded files are resource files, save each file to folder  
      } else {
        const { originalname } = req.files[0];

        // Remove extension from file name to get file ID
        const file_id = originalname.split('.')[0];

        // If type_id is undefined make a directory under file_id. Otherwise make a directory under type_id/file_id
        const dir = type_id === undefined ? `./files/${file_id}` : `./files/${type_id}/${file_id}`;

        // Make a folder if it doesn't exist
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir);
        }

        // Move each file to '/file_id/file' folder
        req.files.forEach(async ({ path, originalname, mimetype }) => {
          let type_name;

          // Check if file type is .json
          if (mimetype === 'application/json') {
            const metadata = JSON.parse(fs.readFileSync(path, 'utf-8'));
            console.log(metadata);
          }

          if (type_id === 'be3cda23-f2cc-4c33-9e40-10a6ffac5977') {
            type_name = 'Resource.Image';
          }

          if (type_id === '9d3447fc-e4b5-4687-9f69-017cdee3a7b8') {
            type_name = 'Resource.Model'
          }

          const resource_data = await query.save_resource_data(originalname.split('.')[0], type_name, 'ResourceData', originalname);

          mv(path, `${dir}/${originalname}`, err => {
            if (err) {
              return res.status(400).send(err);
            }
          });

          // Send uploaded files information if all goes well
          return res.status(201).send(resource_data.rows);
        });

        // Send uploaded files information if all goes well
        return res.status(201).send(req.files);
      }
    });
  });
};