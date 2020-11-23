import React from 'react';
import Preview from '../Preview';
import { Modal } from 'antd';

const AttachModal = props => {
  const getModalWidth = () => {
    if (props.type?.includes('image')) return '50%';
    else if (props.type?.includes('pdf')) return '40%';
    else return '520px';
  };
  const getModalBodyHeight = () => {
    if (props.type?.includes('image')) return { height: '80vh' };
    else return { height: '100%' };
  };

  return (
    <Modal
      centered
      destroyOnClose
      footer={null}
      onCancel={props.handleOnCancel}
      onOk={props.handleOnCancel}
      visible={props.isVisible}
      width={getModalWidth()}
    >
      <div style={getModalBodyHeight()}>
        <Preview
          thumbnail_url={props.thumbnail_url}
          type={props.type}
          url={props.url}
          width='100%'
        />
      </div>
    </Modal>
  );
};

export default AttachModal;
