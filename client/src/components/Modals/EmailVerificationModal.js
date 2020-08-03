import React, { Component } from 'react';
import axios from 'axios';
import { Button, Modal, notification } from 'antd';

class EmailVerificationModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isSubmitting: false };
    this.handleClick = this.handleClick.bind(this);
  }

  async handleClick() {
    this.setState({ isSubmitting: true });
    await axios.post('/api/request_verification', { email: this.props.unVerifiedEmail, first_name: this.props.unVerifiedUser });
    this.props.onCancel();
    this.setState({ isSubmitting: false });
    return notification.info({
      message: 'Verification email has been sent to your email',
      description: 'Please check your inbox'
    });
  }

  render() {
    return (
      <Modal
        centered
        footer={null}
        visible={this.props.isVisible}
        onCancel={this.props.onCancel}
      >
        <h3>Please verify your email to complete the signup process</h3>
        <p>Verification email has been sent to <b>{this.props.unVerifiedEmail}</b></p>
        <p>Please check your inbox</p>
        {this.props.isFromLogin && (
          <Button
            icon='mail'
            loading={this.state.isSubmitting}
            onClick={this.handleClick}
            type='primary'
          >
            Resend verification
          </Button>
        )}
      </Modal>
    );
  }
}

export default EmailVerificationModal;