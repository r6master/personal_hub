const fs = require('fs');
const mv = require('mv');
const { v4: uuidv4 } = require('uuid');
const query = require('../query');

module.exports = async (mimetype, originalname, path) => {
  const fileType = mimetype.split('/')[0];
  const fileExtension = originalname.split('.')[1];
  const dir = `client/public/resource/${fileType}`;
  const uuid = uuidv4();
  const newFileName = `${uuid}.${fileExtension}`;
  const newPath = `${dir}/${newFileName}`;
  const resource = await query.create_resource(originalname, fileType, '', newFileName);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  mv(path, newPath, async err => {
    if (err) {
      fs.unlinkSync(path);
      return res.status(500).send(err);
    }
  });

  return resource;
};