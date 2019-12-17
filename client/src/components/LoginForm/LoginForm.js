import React, { Component } from 'react';
import { compose } from 'redux';
import { withRouter } from 'react-router-dom';
import { Field, reduxForm } from 'redux-form';
import { connect } from 'react-redux';
import { Button, Form } from 'antd';
import FormField from '../FormField/FormField';
import styles from './LoginForm.module.css';
import { userLogin } from '../../actions';

class LoginForm extends Component {
  constructor(props) {
    super(props);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.renderInputItems = this.renderInputItems.bind(this);
  }

  handleFormSubmit(value) {
    const { email, password } = value;
    const formData = {
      ...value,
      email: email.toLowerCase().trim(),
      password: password.trim()
    };
    this.props.userLogin(formData, () => {
      window.location.href = '/cms/scenario';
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
      <Form onSubmit={handleSubmit(this.handleFormSubmit)}>
        {this.renderInputItems()}
        <p className={styles.ErrorMessage}>{message}</p>
        <Button
          type='primary'
          htmlType='submit'
          className={styles.LoginButton}
        >
          Sign In
        </Button>
      </Form>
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
