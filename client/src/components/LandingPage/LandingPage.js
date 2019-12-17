import React, { Component } from 'react';
import Fade from 'react-fade-in';
import { Button, Modal } from 'antd';
import LoginForm from '../LoginForm/LoginForm';
import SignupForm from '../SignupForm/SignupForm';
import styles from './LandingPage.module.css';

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
  }

  render() {
    return (
      <Fade>
        <div className={styles.LandingPageContainer}>
          <div>
            <h1>Intellian Intro Text + Image</h1>
            <LoginForm />
            <Button onClick={this.handleModalOpen}>Sign Up</Button>
          </div>
        </div>
        <Modal
          centered
          destroyOnClose
          closable={false}
          okText='Create'
          title='Create Account'
          footer={null}
          visible={this.state.modalVisible}
          onCancel={this.handleModalClose}
        >
          <SignupForm onClose={this.handleModalClose} />
        </Modal>
      </Fade>
    );
  }
}

export default LandingPage;