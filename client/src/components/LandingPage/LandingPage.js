import React, { Component } from 'react';
import Fade from 'react-fade-in';
import { Button, Icon, Modal } from 'antd';
import LoginForm from '../LoginForm';
import SignupForm from '../SignupForm';
import styles from './LandingPage.module.css';
import logo from '../../assets/icons/logo.png';

class LandingPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      modalVisible: false,
      verificationModalVisible: false,
      unVerifiedEmail: null
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
    this.handleUserCreate = this.handleUserCreate.bind(this);
  }

  handleModalOpen() {
    this.setState({ modalVisible: true });
  }

  handleModalClose() {
    this.setState({ modalVisible: false });
  }

  handleUserCreate(email) {
    this.setState({ modalVisible: false, verificationModalVisible: true, unVerifiedEmail: email });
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
          title='Create Account'
          visible={this.state.modalVisible}
          onCancel={this.handleModalClose}
        >
          <SignupForm onUserCreate={this.handleUserCreate} />
        </Modal>
        <Modal
          centered
          footer={null}
          visible={this.state.verificationModalVisible}
          onCancel={() => this.setState({ verificationModalVisible: false })}
          onOk={() => this.setState({ verificationModalVisible: false })}
        >
          <h3><Icon type='mail' /> Please verify your e-mail to finish signing up</h3>
          <p>Verification e-mail is sent to {this.state.unVerifiedEmail}</p>
          <p>Please check your inbox</p>
          <Button
            ghost
            size='small'
            type='primary'
          >
            Resend verification
          </Button>
        </Modal>
      </Fade>
    );
  }
}

export default LandingPage;