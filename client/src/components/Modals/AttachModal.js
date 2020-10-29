import React from 'react';
import Preview from '../Preview';
import { Modal } from 'antd';

const AttachModal = props => {
  const width = props.type?.includes('pdf') ? '40%' : 416;

  return (
    <Modal
      destroyOnClose
      footer={null}
      onCancel={props.handleOnCancel}
      onOk={props.handleOnCancel}
      visible={props.isVisible}
      width={width}
    >
      <Preview
        thumbnail_url={props.thumbnail_url}
        type={props.type}
        url={props.url}
        width='100%'
      />
    </Modal>
  );
};

export default AttachModal;
