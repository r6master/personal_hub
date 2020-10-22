import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Input, Modal, notification } from 'antd';
import { addUserToGroup } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

class AssignUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      email: '',
    };
    this.handleInviteUser = this.handleInviteUser.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
  }

  async handleInviteUser() {
    const isValidEmail = /\S+@\S+\.\S+/.test(this.state.email);
    this.setState({ isSubmitting: true });
    if (!this.state.email) {
      this.setState({ isSubmitting: false });
      return notification.warning({ message: 'Email cannot be empty' });
    }

    if (!isValidEmail) {
      this.setState({ isSubmitting: false });
      return notification.warning({
        message: 'Please enter a valid email address',
      });
    }

    try {
      const formData = {
        email: this.state.email,
        company_id: this.props.current_user.data.is_system_admin
          ? this.props.selectedCompanyId
          : this.props.current_user.data.company_id,
      };
      const request = await axios.post(
        '/api/company_invitation',
        formData,
        authorizeRequest()
      );
      if (request.data.status === 'error') {
        this.setState({ isSubmitting: false });
        return notification.warning({ message: request.data.message });
      } else {
        notification.success({
          message: 'Invitation email has been sent successfully',
        });
      }
    } catch (err) {
      notification.error({
        message: 'Invitation could not be sent due to an unexpected error',
      });
    }
    this.setState({ isSubmitting: false, email: '' });
    this.props.onCancel();
  }

  handleInputChange(e) {
    this.setState({ email: e.target.value });
  }

  render() {
    return (
      <Modal
        destroyOnClose
        cancelText='No'
        footer={null}
        onCancel={this.props.onCancel}
        okText='Yes'
        title='Invite User'
        visible={this.props.visible}
      >
        <div>
          <Input
            autoFocus
            className={styles.AddUserInput}
            placeholder='Enter an email'
            onChange={this.handleInputChange}
            type='email'
            value={this.state.email}
          />
          <Button
            icon='mail'
            loading={this.state.isSubmitting}
            onClick={this.handleInviteUser}
            type='primary'
          >
            Invite
          </Button>
        </div>
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, filtered_company_id }) {
  return {
    current_user,
    filtered_company_id,
  };
}

export default connect(mapStateToProps, { addUserToGroup })(AssignUserModal);
