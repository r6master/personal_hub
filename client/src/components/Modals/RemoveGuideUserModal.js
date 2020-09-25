import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, notification } from 'antd';
import {
  removeAssignedGuideFromUser,
  resetIsGuideRemoved,
} from '../../actions';
import { fetchToken } from '../../utils/token';

class RemoveGuideUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isDeleting: false };
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  async handleModalOk() {
    try {
      this.setState({ isDeleting: true });
      await axios.delete('/api/assign_guide', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: this.props.selectedUserData.id },
      });
      this.setState({ isDeleting: false });
      this.props.onClose();
      this.props.removeAssignedGuideFromUser(this.props.selectedUserData.id);
      this.props.resetIsGuideRemoved();
      notification.success({
        message: 'Guide has been successfully removed from the user',
      });
    } catch (err) {
      this.setState({ isDeleting: false });
      this.props.onClose();
      notification.error({ message: 'Guide could not be removed' });
    }
  }

  render() {
    const { selectedUserData, visible, onClose } = this.props;

    if (selectedUserData) {
      return (
        <Modal
          destroyOnClose
          title='Remove Guide From User'
          okButtonProps={{
            icon: 'delete',
            type: 'danger',
            loading: this.state.isDeleting,
          }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          visible={visible}
          onOk={this.handleModalOk}
          onCancel={onClose}
        >
          <p>
            <Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you
            sure you want to remove this guide from the following user?
          </p>
          <h1>
            {selectedUserData.first_name} {selectedUserData.last_name}
          </h1>
        </Modal>
      );
    }

    return null;
  }
}

export default connect(null, {
  removeAssignedGuideFromUser,
  resetIsGuideRemoved,
})(RemoveGuideUserModal);
