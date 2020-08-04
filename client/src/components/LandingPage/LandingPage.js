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
      isSubmitting: false,
      resetPasswordModalVisible: false,
      signupModalVisible: false,
      verificationModalVisible: false,
      unVerifiedEmail: null,
      unVerifiedUser: null
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
    this.handleUserCreate = this.handleUserCreate.bind(this);
    this.handlePasswordReset = this.handlePasswordReset.bind(this);
    this.handleEmailModalClose = this.handleEmailModalClose.bind(this);
    this.handlePasswordModalOpen = this.handlePasswordModalOpen.bind(this);
    this.handlePasswordModalClose = this.handlePasswordModalClose.bind(this);
  }

  handleModalOpen() {
    this.setState({ signupModalVisible: true });
  }

  handleModalClose() {
    this.setState({ signupModalVisible: false });
  }

  handleEmailModalClose() {
    this.setState({ verificationModalVisible: false });
  }

  handlePasswordModalOpen() {
    this.setState({ resetPasswordModalVisible: true });
  }

  handlePasswordModalClose() {
    this.setState({ resetPasswordModalVisible: false });
  }

  handleUserCreate(email, first_name) {
    this.setState({
      signupModalVisible: false,
      verificationModalVisible: true,
      unVerifiedUser: first_name,
      unVerifiedEmail: email
    });
  }

  async handlePasswordReset(e) {
    e.preventDefault();
    this.setState({ isSubmitting: true });
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { email, first_name } = value;
        const request = await axios.post('/api/reset_password', { email, first_name });
        if (request.data.message === 'Error: Email not found') {
          this.setState({ isSubmitting: false });
          return notification.error({
            message: 'Email is not found',
            description: 'Please check your email and try again'
          });
        }

        if (request.data.message === 'Error: First name does not match') {
          this.setState({ isSubmitting: false });
          return notification.error({
            message: 'Email is not found',
            description: 'Email associated with your first name is not found'
          });
        }

        this.handlePasswordModalClose();
        this.setState({ isSubmitting: false });
        return notification.info({
          message: 'Password reset email has been sent to your email',
          description: 'Please check your inbox and/or spam folder'
        });
      }
    });
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <div className={styles.Container}>
        <div className={styles.LandingPageContainer}>
          <Fade>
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
              <p className={styles.ForgotPasswordText} onClick={this.handlePasswordModalOpen}>Forgot my password</p>
            </div>
          </Fade>
        </div>
        <Modal
          centered
          destroyOnClose
          closable={false}
          footer={null}
          title='Create New Account'
          visible={this.state.signupModalVisible}
          onCancel={this.handleModalClose}
        >
          <SignupForm
            onCancel={this.handleModalClose}
            onUserCreate={this.handleUserCreate}
          />
        </Modal>
        <Modal
          centered
          destroyOnClose
          okText='Send'
          cancelText='Close'
          okButtonProps={{ icon: 'mail', loading: this.state.isSubmitting }}
          cancelButtonProps={{ icon: 'close' }}
          title='Reset Password'
          visible={this.state.resetPasswordModalVisible}
          onOk={this.handlePasswordReset}
          onCancel={this.handlePasswordModalClose}
        >
          <Form>
            <Form.Item required label='Email'>
              {getFieldDecorator('email', {
                rules: [{ required: true, whitespace: true },]
              })(
                <Input
                  autoComplete='off'
                  type='email'
                  placeholder='Please enter your email'
                />
              )}
            </Form.Item>
            <Form.Item required label='First Name'>
              {getFieldDecorator('first_name', {
                rules: [{ required: true, whitespace: true },]
              })(
                <Input
                  autoComplete='off'
                  placeholder='Please enter your first name'
                />
              )}
            </Form.Item>
          </Form>
        </Modal>
        <EmailVerificationModal
          isVisible={this.state.verificationModalVisible}
          unVerifiedEmail={this.state.unVerifiedEmail}
          unVerifiedUser={this.state.unVerifiedUser}
          onCancel={this.handleEmailModalClose}
        />
      </div>
    );
  }
}

export default Form.create({ name: 'reset-password' })(LandingPage);