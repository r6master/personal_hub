import React, { Component } from 'react';
import Fade from 'react-fade-in';
import { Button, Modal } from 'antd';
import EmailVerificationModal from '../Modals/EmailVerificationModal';
import LoginForm from '../LoginForm';
import SignupForm from '../SignupForm';
import ResetPasswordModal from '../Modals/ResetPasswordModal';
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
      unVerifiedUser: null,
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
    this.handleUserCreate = this.handleUserCreate.bind(this);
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
      unVerifiedEmail: email,
    });
  }

  render() {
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
              <p
                className={styles.ForgotPasswordText}
                onClick={this.handlePasswordModalOpen}
              >
                Forgot my password
              </p>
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
        <ResetPasswordModal
          visible={this.state.resetPasswordModalVisible}
          handleOnCancel={this.handlePasswordModalClose}
        />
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

export default LandingPage;
