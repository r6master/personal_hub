import { message } from 'antd';

export const getBase64 = (img, callback) => {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

export const beforeUpload = file => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt10M = file.size < 10000000;

  // if (!isJpgOrPng) {
  //   message.error('You can only upload PNG/JPG/JPEG file');
  // }

  if (!isLt10M) {
    message.error('Image size must be smaller than 10MB');
  }

  return isJpgOrPng && isLt10M;
}