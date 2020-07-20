import React from 'react';
import { Modal } from 'antd';

const style = { width: '100%' };

const ToolImageModal = props => (
  <Modal
    footer={null}
    onCancel={props.handleOnCancel}
    onOk={props.handleOnCancel}
    visible={props.isVisible}
  >
    <img
      alt='tools'
      src={`/${props.url}`}
      style={style}
    />
  </Modal>
)

export default ToolImageModal;