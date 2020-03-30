const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const createImageFile = (imageType, imageUrl, type) => {
  let base64Data;
  let extension;
  let dir;

  if (imageType === 'image/png') {
    base64Data = imageUrl.replace(/^data:image\/png;base64,/, '');
    extension = 'png';
  } else if (imageType === 'image/jpg') {
    base64Data = imageUrl.replace(/^data:image\/jpg;base64,/, '');
    extension = 'jpg';
  } else {
    base64Data = imageUrl.replace(/^data:image\/jpeg;base64,/, '');
    extension = 'jpeg';
  }

  const imageFile = `${uuidv4()}.${extension}`;

  if (type === 'profile') {
    dir = path.join(__dirname, `../../client/public/profile/${imageFile}`);
  } else {
    dir = path.join(__dirname, `../../client/public/attachment/${imageFile}`)
  }

  fs.writeFileSync(dir, base64Data, 'base64');

  return imageFile;
}

module.exports = createImageFile;