const fs = require('fs');
const mv = require('mv');
const path = require('path');
const requireAuth = require('../middlewares/requireAuth');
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
  // Route for getting files list
  app.get('/api/files', (req, res) => {
    const jsonFiles = [];
    const { typeId } = req.query;

    // Function that checks if there are any directories within the root directory
    const getJsonFiles = dir => {
      // Read files inside a directory and check for any directories
      fs.readdirSync(dir).forEach(file => {
        const dirPath = path.join(dir, file);
        const isDirectory = fs.statSync(dirPath).isDirectory();
        const sizeInBytes = fs.statSync(dirPath).size;
        const extension = path.extname(file);

        // If a file is a directory, keep running the getJsonFiles function until there are no more directories left
        if (isDirectory) {
          getJsonFiles(dirPath);
        } else {
          // If there are no more directories left, only push JSON file data to jsonFiles array
          if (extension === '.json') {
            jsonFiles.push({
              name: file,
              sizeInBytes,
              dirPath,
              typeId
            });
          }
        }
      });
    };

    const createJsonData = (arr, res) => {
      try {
        const jsonData = arr.map(({ name, sizeInBytes, typeId, dirPath }) => {
          // If file is not emtpy, return the JSON data
          if (sizeInBytes !== 0) {
            return {
              sizeInBytes,
              typeId,
              fileId: name.split('_')[0], // Get file ID by spliting file name by _
              meta: JSON.parse(fs.readFileSync(dirPath, 'utf-8')) // Return metadata
            }
          }
        });
        return res.status(200).send(jsonData);
      } catch (err) {
        return res.status(400).send(err);
      }
    };

    getJsonFiles(`./files/${typeId}`);
    createJsonData(jsonFiles, res);
  });

  // Route for files upload
  app.post('/api/upload', (req, res) => {
    upload(req, res, err => {
      // Send error if something goes wrong during uploading process
      if (err instanceof multer.MulterError) {
        return res.status(400).send(err);
      }

      // Send error if files have not been selected 
      if (!req.files) {
        return res.status(400).send({ message: 'You must select a file to upload' });
      }

      const { originalname } = req.files[0];

      // Remove '.zip' or '_metadata.json' from file name to use file ID as the folder name. 
      const folderName = originalname.includes('.zip') ? originalname.split('.zip')[0] : originalname.split('_metadata.json');
      const dir = `./files/${folderName}`;

      // Make a folder if it doesn't exist
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir);
      }

      // Move each file to '/fileID/file' folder
      req.files.forEach(file => mv(`${file.destination}/${file.originalname}`, `${dir}/${file.originalname}`, err => {
        if (err) {
          return res.status(400).send(err);
        }

        // Send uploaded files information if all goes well
        return res.status(201).send(req.files);
      }));
    });
  });
};