import React, { Component } from 'react';
import axios from 'axios';
import { Modal, notification } from 'antd';

class EmailVerificationModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isSubmitting: false };
    this.handleClick = this.handleClick.bind(this);
  }

  async handleClick() {
    this.setState({ isSubmitting: true });
    try {
      await axios.post('/api/request_verification', {
        email: this.props.unVerifiedEmail,
        first_name: this.props.unVerifiedUser,
      });
      this.props.onCancel();
      this.setState({ isSubmitting: false });
      return notification.success({
        message: 'Verification email has been sent to your email',
        description: 'Please check your inbox and/or spam folder',
      });
    } catch (err) {
      this.setState({ isSubmitting: false });
      return notification.error({
        message: 'Verification email could not be sent',
      });
    }
  }

  render() {
    return (
      <Modal
        centered
        cancelText='Close'
        cancelButtonProps={{ icon: 'close' }}
        okButtonProps={{ icon: 'mail', loading: this.state.isSubmitting }}
        okText='Resend'
        onCancel={this.props.onCancel}
        onOk={this.handleClick}
        visible={this.props.isVisible}
      >
        <h3>Please verify your email to complete the signup process</h3>
        <p>
          Verification email has been sent to{' '}
          <b>{this.props.unVerifiedEmail}</b>
        </p>
        <p>Please check your inbox and/or spam folder</p>
      </Modal>
    );
  }
}

export default EmailVerificationModal;
