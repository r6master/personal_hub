import React from 'react';
import { Modal } from 'antd';

const ToolImageModal = props => (
  <Modal
    footer={null}
    onCancel={props.handleOnCancel}
    onOk={props.handleOnCancel}
    visible={props.isVisible}
  >
    <img
      alt='tools'
      src={`/${props.resource_url}`}
      style={{ width: '100%' }}
    />
  </Modal>
)

export default ToolImageModal;