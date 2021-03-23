import React from 'react';
import { Icon, Typography } from 'antd';
import ReactAudioPlayer from 'react-audio-player';
import PDFViewer from 'pdf-viewer-reactjs';

const { Text } = Typography;
const style = { width: '100%', height: '100%', objectFit: 'contain' };

const handleImageError = e => {
  // 원본 이미지 파일이 없을시 디폴트 이미지 로고 출력
  e.target.onerror = null;
  e.target.src = '/icon/image.png';
};

const Preview = ({ type, url, width }) => {
  const src = url.includes('data:') ? url : `/${url}`;
  if (type.includes('image')) {
    return (
      <img
        alt='attachment'
        onError={handleImageError}
        src={src}
        style={style}
      />
    );
  }

  if (type.includes('video')) {
    return (
      <video controls autoPlay={false} style={{ width }}>
        <source src={src} type='video/mp4' />
      </video>
    );
  }

  if (type.includes('pdf')) {
    return <PDFViewer document={{ url: src }} />;
  }

  if (type.includes('audio')) {
    return <ReactAudioPlayer controls src={src} />;
  }

  return (
    <Text strong>
      <Icon theme='twoTone' twoToneColor='red' type='warning' /> Preview is not
      supported for this type of file
    </Text>
  );
};

export default Preview;
