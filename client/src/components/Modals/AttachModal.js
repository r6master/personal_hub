import React from 'react';
import { Modal } from 'antd';

const AttachModal = props => {
  const Attach = () => {
    if (props.type === 'image') {
      return (
        <img
          alt='attachment'
          src={`/resource/${props.url}`}
          style={{ width: '100%' }}
        />
      );
    }

    if (props.type === 'video') {
      return (
        <video controls autoPlay={false} width='100%'>
          <source src={`/resource/${props.url}`} />
        </video>
      );
    }
  };

  return (
    <Modal
      cancelText='Close'
      closable={false}
      onCancel={props.handleOnCancel}
      onOk={props.handleOnCancel}
      visible={props.isVisible}
    >
      <Attach />
    </Modal>
  );
};

export default AttachModal;