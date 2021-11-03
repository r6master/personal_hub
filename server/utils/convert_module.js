const fs = require('fs');

exports.blobToBase64 = (file) => {
  if (fs.existsSync(file)) {
    if(file.includes('pdf')){
      return 'data:application/pdf;base64,' + fs.readFileSync(file, 'base64');
    }
    return 'data:image/png;base64,' + fs.readFileSync(file, 'base64');
  }
    return  null;
};