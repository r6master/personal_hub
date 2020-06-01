import React from 'react';
import PDFViewer from 'pdf-viewer-reactjs';
import { Modal } from 'antd';

const AttachModal = props => {
  const width = props.type && props.type.includes('pdf') ? '40%' : 416;

  const Attach = () => {
    const src = props.url.includes('data:') ? props.url : `/${props.url}`;
    if (props.type.includes('image')) {
      return (
        <img
          alt='attachment'
          src={src}
          style={{ width: '100%' }}
        />
      );
    }

    if (props.type.includes('video')) {
      return (
        <video controls autoPlay={false} width='100%'>
          <source src={src} type='video/mp4' />
        </video>
      );
    }

    if (props.type.includes('pdf')) {
      return <PDFViewer document={{ url: src }} />;
    }

    return <h3>Preview is not supported for this file</h3>;
  };

  return (
    <Modal
      footer={null}
      onCancel={props.handleOnCancel}
      onOk={props.handleOnCancel}
      visible={props.isVisible}
      width={width}
    >
      <Attach />
    </Modal>
  );
};

export default AttachModal;