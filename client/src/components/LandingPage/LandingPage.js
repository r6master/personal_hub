import React, { Component } from 'react';
import { connect } from 'react-redux';
import Fade from 'react-fade-in';
import { Button, Modal } from 'antd';
import { resetAuthMessage } from '../../actions';
import LoginForm from '../LoginForm';
import SignupForm from '../SignupForm';
import styles from './LandingPage.module.css';
import logo from '../../assets/logo.png';

class LandingPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      modalVisible: false
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
  }

  handleModalOpen() {
    this.setState({ modalVisible: true });
  }

  handleModalClose() {
    this.setState({ modalVisible: false });
    this.props.resetAuthMessage();
  }

  render() {
    return (
      <Fade>
        <div className={styles.LandingPageContainer}>
          <div className={styles.LogoInputContainer}>
            <img alt='logo' src={logo} style={{ mixBlendMode: 'multiply' }} />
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
          <SignupForm onClose={this.handleModalClose} />
        </Modal>
      </Fade>
    );
  }
}

export default connect(null, { resetAuthMessage })(LandingPage);