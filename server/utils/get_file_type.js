// PARAMETER로 넘어온 파일 type 에 따라 적절한 type을 리턴

module.exports = type => {
  if (type.includes('pdf')) return 'pdf';
  if (type.includes('image')) return 'image';
  if (type.includes('video')) return 'video';
  if (type.includes('audio')) return 'audio';
  return 'model';
};
