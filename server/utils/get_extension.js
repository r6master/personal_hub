// PARAMETER로 넘어온 파일 type 에 따라 적절한 type을 리턴

module.exports = path => {
    let fileLength = path.fileLength;
    let lastDot = path.lastIndexOf('.');
    let fileExtension = path.substring(lastDot + 1, fileLength);
    return fileExtension;
};