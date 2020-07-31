import { notification } from 'antd';

export const beforeUpload = file => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt10M = file.size < 10000000;

  if (!isJpgOrPng) {
    notification.warning({ message: 'You can only upload PNG/JPG/JPEG file' });
  }

  if (!isLt10M) {
    notification.warning({ message: 'Image size must be smaller than 10MB' });
  }

  return isJpgOrPng && isLt10M;
}