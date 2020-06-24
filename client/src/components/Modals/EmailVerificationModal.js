import React, { Component } from 'react';
import axios from 'axios';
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
        <p>Verification email has been sent to <b>{this.props.unVerifiedEmail}</b></p>
        <p>Please check your inbox</p>
        {this.props.isFromLogin && (
          <Button
            ghost
            size='small'
            type='primary'
            onClick={async () => {
              await axios.get(`/api/request_verification?email=${this.props.unVerifiedEmail}&name=${this.props.unVerifiedUser}`);
              this.props.onCancel();
              return notification.info({
                message: 'Verification email has been sent to your email',
                description: 'Please check your inbox'
              });
            }}
          >
            Resend verification
          </Button>
        )}
      </Modal>
    );
  }
}

export default EmailVerificationModal;