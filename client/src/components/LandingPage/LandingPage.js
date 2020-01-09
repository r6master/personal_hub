import React, { Component } from 'react';
import { connect } from 'react-redux';
import Fade from 'react-fade-in';
import { Button, Modal, Typography } from 'antd';
import { resetAuthMessage } from '../../actions';
import LoginForm from '../LoginForm';
import SignupForm from '../SignupForm';
import styles from './LandingPage.module.css';

const { Title } = Typography;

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
          <div>
            <Title level={3}>Intellian Intro Text + Image</Title>
            <LoginForm />
            <Button
              block
              className={styles.SignupButton}
              onClick={this.handleModalOpen}
              size='large'
            >
              Sign Up
            </Button>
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