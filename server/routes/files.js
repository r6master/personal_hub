const fs = require('fs');
const mv = require('mv');
const path = require('path');
const requireAuth = require('../middlewares/requireAuth'); // add back to each routes after testing
const query = require('../query');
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
    const data = await query.get_guide_data();
    res.status(200).send(data.rows);
  });
  // Route for getting files list
  app.get('/api/files', (req, res) => {
    const json_files = [];
    const { type_id } = req.query;

    // Function that checks if there are any directories within the root directory
    function getJsonFiles(dir) {
      // Read files inside a directory and check for any directories
      fs.readdirSync(dir).forEach(file => {
        const dir_path = path.join(dir, file);
        const is_directory = fs.statSync(dir_path).isDirectory();
        const size_in_bytes = fs.statSync(dir_path).size;
        const extension = path.extname(file);

        // If a file is a directory, keep running the getJsonFiles function until there are no more directories left
        if (is_directory) {
          getJsonFiles(dir_path);
        } else {
          // If there are no more directories left, only push JSON file data to jsonFiles array
          if (extension === '.json') {
            json_files.push({
              name: file,
              size_in_bytes,
              dir_path,
              type_id
            });
          }
        }
      });
    };

    function createJsonData(arr) {
      try {
        const json_data = arr.map(({ name, size_in_bytes, type_id, dir_path }) => {
          // If file is not emtpy, return the JSON data
          if (size_in_bytes !== 0) {
            return {
              size_in_bytes,
              type_id,
              file_id: name.split('_')[0], // Get file ID by spliting file name by _
              meta: JSON.parse(fs.readFileSync(dir_path, 'utf-8')) // Return metadata
            }
          }
        });
        return res.status(200).send(json_data);
      } catch (err) {
        return res.status(400).send(err);
      }
    };

    getJsonFiles(`./files/${type_id}`);
    createJsonData(json_files);
  });

  // Route for uploading files
  app.post('/api/files/upload', (req, res) => {
    const { type_id } = req.query;

    upload(req, res, err => {
      // Send error if something goes wrong during uploading process
      if (err instanceof multer.MulterError) {
        return res.status(400).send(err);
      }

      // Send error if files have not been selected 
      if (req.files.length === 0 || req.files === undefined) {
        return res.status(400).send({ message: 'You must select a file to upload' });
      }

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
      req.files.forEach(({ path, originalname, mimetype }) => {

        // Check if file type is .json
        if (mimetype === 'application/json') {
          const metadata = fs.readFileSync(path, 'utf-8');
          console.log(metadata);
        }

        mv(path, `${dir}/${originalname}`, err => {
          if (err) {
            return res.status(400).send(err);
          }
        });
      });

      // Send uploaded files information if all goes well
      return res.status(201).send(req.files);
    });
  });
};