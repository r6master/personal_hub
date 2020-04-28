import React from 'react';
import { Modal } from 'antd';

const AttachModal = props => {
  const Attach = () => {
    if (props.type.includes('image')) {
      return (
        <img
          alt='attachment'
          src={props.url}
          style={{ width: '100%' }}
        />
      );
    }

    if (props.type.includes('video')) {
      return (
        <video controls autoPlay={false} width='100%'>
          <source src={props.url} type='video/mp4' />
        </video>
      );
    }
  };

  return (
    <Modal
      footer={null}
      onCancel={props.handleOnCancel}
      onOk={props.handleOnCancel}
      visible={props.isVisible}
    >
      <Attach />
    </Modal>
  );
};

export default AttachModal;