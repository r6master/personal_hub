import React from 'react';
import PDFViewer from 'pdf-viewer-reactjs';

const AttachModal = ({ type, url, width }) => {
  const src = url.includes('data:') ? url : `/${url}`;
  if (type.includes('image')) {
    return (
      <img
        alt='attachment'
        src={src}
        style={{ width }}
      />
    );
  }

  if (type.includes('video')) {
    return (
      <video
        controls
        autoPlay={false}
        style={{ width }}
      >
        <source
          src={src}
          type='video/mp4'
        />
      </video>
    );
  }

  if (type.includes('pdf')) {
    return <PDFViewer document={{ url: src }} />;
  }

  return <h3>Preview is not supported for this file</h3>;
};

export default AttachModal;