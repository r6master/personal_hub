const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const createFile = (type, url, folder) => {
  const base64Data = url.split(';base64,').pop();
  const extension = type.split('/')[1];
  let dir;

  const file = `${uuidv4()}.${extension}`;

  dir = path.join(__dirname, `../../client/public/${folder}/${file}`);

  fs.writeFileSync(dir, base64Data, 'base64');

  return file;
};

module.exports = createFile;