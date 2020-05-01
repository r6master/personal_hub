const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const createFile = (name, url, type) => {
  const base64Data = url.split(';base64,').pop();
  const extension = name.split('.')[1];
  const dir = `client/public/resource/${type}`;
  const newFileName = `${uuidv4()}.${extension}`;
  const newPath = `${dir}/${newFileName}`;

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(newPath, base64Data, 'base64');

  return newFileName;
};

module.exports = createFile;
