import React, { Component } from 'react';
import Fade from 'react-fade-in';
import { Button, Modal, Form, Input, notification } from 'antd';
import axios from 'axios';
import EmailVerificationModal from '../Modals/EmailVerificationModal';
import LoginForm from '../LoginForm';
import SignupForm from '../SignupForm';
import styles from './LandingPage.module.css';
import logo from '../../assets/icons/logo.png';

class LandingPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      passwordResetEmail: null,
      resetPasswordModalVisible: false,
      signupModalVisible: false,
      verificationModalVisible: false,
      unVerifiedEmail: null,
      unVerifiedUser: null
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
    this.handleUserCreate = this.handleUserCreate.bind(this);
    this.handlePasswordResetClick = this.handlePasswordResetClick.bind(this);
  }

  handleModalOpen() {
    this.setState({ signupModalVisible: true });
  }

  handleModalClose() {
    this.setState({ signupModalVisible: false });
  }

  handleUserCreate(email, first_name) {
    this.setState({
      signupModalVisible: false,
      verificationModalVisible: true,
      unVerifiedUser: first_name,
      unVerifiedEmail: email
    });
  }

  async handlePasswordResetClick() {
    const request = await axios.post('/api/reset_password', { email: this.state.passwordResetEmail });
    if (request.data.message === 'Error: Email not found') {
      return notification.error({
        message: 'Email is not found',
        description: 'Please check your email and try again'
      });
    }
    this.setState({ resetPasswordModalVisible: false, passwordResetEmail: '' });
    return notification.info({
      message: 'Password reset email has been sent to your email',
      description: 'Please check your inbox'
    });
  }

  render() {
    return (
      <Fade>
        <div className={styles.LandingPageContainer}>
          <div className={styles.LogoInputContainer}>
            <img alt='logo' src={logo} className={styles.Logo} />
            <h1 className={styles.Header}>Make Workforce Smarter</h1>
            <LoginForm />
            <Button
              block
              ghost
              icon='user-add'
              onClick={this.handleModalOpen}
              type='primary'
            >
              Sign Up
            </Button>
            <p className={styles.ForgotPasswordText} onClick={() => this.setState({ resetPasswordModalVisible: true })}>Forgot my password</p>
          </div>
          <div className={styles.CopyrightContainer}>
            <p className={styles.CopyrightText}>Powered by Zinnotech - ©2020 Zinnotech, Inc. All rights reserved.</p>
          </div>
        </div>
        <Modal
          centered
          destroyOnClose
          closable={false}
          footer={null}
          title='Create an account'
          visible={this.state.signupModalVisible}
          onCancel={this.handleModalClose}
        >
          <SignupForm onUserCreate={this.handleUserCreate} />
        </Modal>
        <Modal
          centered
          destroyOnClose
          footer={null}
          title='Reset password'
          visible={this.state.resetPasswordModalVisible}
          onCancel={() => this.setState({ resetPasswordModalVisible: false })}
        >
          <Form.Item label='Email'>
            <Input
              type='email'
              value={this.state.passwordResetEmail}
              placeholder='Please enter your email'
              onChange={e => this.setState({ passwordResetEmail: e.target.value })}
              onPressEnter={this.handlePasswordResetClick}
            />
          </Form.Item>
          <Button
            type='primary'
            onClick={this.handlePasswordResetClick}
          >
            Send
          </Button>
        </Modal>
        <EmailVerificationModal
          isVisible={this.state.verificationModalVisible}
          unVerifiedEmail={this.state.unVerifiedEmail}
          unVerifiedUser={this.state.unVerifiedUser}
          onCancel={() => this.setState({ verificationModalVisible: false })}
        />
      </Fade>
    );
  }
}

export default LandingPage;