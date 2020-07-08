import React, { Component } from 'react';
import { Button, Modal } from 'antd';

class AssignGuideGroupModal extends Component {
  render() {
    return (
      <Modal
        footer={null}
        visible={this.props.isGuideGroupModalVisible}
        onCancel={this.props.onCancel}
      >
        <h1>Assign guide group modal</h1>
        <Button icon='save'>Save</Button>
      </Modal>
    );
  }
}

export default AssignGuideGroupModal;