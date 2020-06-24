import React, { Component } from 'react';
import { Button, Icon, Modal, notification } from 'antd';

class EmailVerificationModal extends Component {
  render() {
    return (
      <Modal
        centered
        footer={null}
        visible={this.props.isVisible}
        onCancel={this.props.onCancel}
      >
        <h3><Icon type='mail' /> Please verify your email to complete the signup process</h3>
        <p>Verification email has been sent to your email address</p>
        <p>Please check your inbox</p>
        <Button
          ghost
          size='small'
          type='primary'
          onClick={() => {
            this.props.onCancel();
            return notification.info({
              message: 'Verification email has been sent to your email',
              description: 'Please check your inbox'
            });
          }}
        >
          Resend verification
        </Button>
      </Modal>
    );
  }
}

export default EmailVerificationModal;