import React from 'react';
import { Icon, Typography } from 'antd';
import ReactAudioPlayer from 'react-audio-player';
import PDFViewer from 'pdf-viewer-reactjs';

const { Text } = Typography;
const style = { height: '12em', objectFit: 'contain' };

const handleImageError = e => {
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
        style={{ ...style, width }}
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
    <Text type='danger'>
      <Icon type='warning' /> Preview is not supported for this file
    </Text>
  );
};

export default Preview;
