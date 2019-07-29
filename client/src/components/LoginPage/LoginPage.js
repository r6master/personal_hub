import React, { Component } from 'react';
import Fade from 'react-fade-in';
import LoginForm from '../LoginForm/LoginForm';
import styles from './LoginPage.module.css';

class LoginPage extends Component {
  render() {
    return (
      <Fade>
        <div className={`${styles.LoginPageContainer} container`}>
          <LoginForm />
        </div>
      </Fade>
    );
  }
}

export default LoginPage;