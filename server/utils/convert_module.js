const fs = require('fs');

exports.blobToBase64 = (file) => {

  if (fs.existsSync(file)) {
    return 'data:image/png;base64,' + fs.readFileSync(file, 'base64');
  }
    return  null;
};