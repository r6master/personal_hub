import React, { Component } from 'react';
import { compose } from 'redux';
import { withRouter } from 'react-router-dom';
import { Field, reduxForm } from 'redux-form';
import { connect } from 'react-redux';
import FormField from '../FormField/FormField';
import styles from './LoginForm.module.css';
import { userLogin } from '../../actions';

class LoginForm extends Component {
  handleFormSubmit = value => {
    const { email, password } = value;
    const formData = {
      ...value,
      email: email.toLowerCase().trim(),
      password: password.trim()
    };
    this.props.userLogin(formData, () => {
      window.location.href = '/contents';
    });
  };

  renderInputItems() {
    const items = [
      { name: 'email', type: 'email' },
      { name: 'password', type: 'password' },
    ];

    return items.map(({ name, type }) => (
      <Field
        key={name}
        label={name}
        name={name}
        component={FormField}
        type={type}
      />
    ));
  }

  render() {
    const { handleSubmit, auth_message: { message } } = this.props;
    return (
      <div className={styles.LoginFormContainer}>
        <h1>Log In</h1>
        <form onSubmit={handleSubmit(this.handleFormSubmit)}>
          {this.renderInputItems()}
          <p className={styles.ErrorMessage}>{message}</p>
          <button
            className={`btn btn-primary ${styles.LoginButton}`}
          >
            Login
          </button>
        </form>
        <p>Don't have an account? <a href='/signup'>Sign up</a></p>
      </div>
    );
  }
}

function validate(value) {
  const errors = {};
  if (!value.email) {
    errors.email = 'Email is required!';
  }
  if (!value.password) {
    errors.password = 'Password is required!';
  }
  return errors;
};

function mapStateToProps({ auth_message }) {
  return {
    auth_message
  };
};

export default compose(withRouter, connect(mapStateToProps, { userLogin }), reduxForm({ validate, form: 'value' }))(LoginForm);
