import React, { Component } from 'react';
import Fade from 'react-fade-in';
import SignupForm from '../SignupForm/SignupForm';
import styles from './SignupPage.module.css';

class SignupPage extends Component {
  render() {
    return (
      <Fade>
        <div className={`${styles.SignupPageContainer} container`}>
          <SignupForm />
        </div>
      </Fade>
    );
  }
}

export default SignupPage;