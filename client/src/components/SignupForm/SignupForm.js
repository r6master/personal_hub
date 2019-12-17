import React, { Component } from 'react';
import { compose } from 'redux';
import { withRouter } from 'react-router-dom';
import { Field, reduxForm } from 'redux-form';
import { connect } from 'react-redux';
import { Button, Form, Upload, Icon } from 'antd';
import { userSignUp } from '../../actions';
import FormField from '../FormField/FormField';
import styles from './SignupForm.module.css';

class SignupForm extends Component {
  constructor(props) {
    super(props);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.renderInputItems = this.renderInputItems.bind(this);
  }

  handleFormSubmit(value) {
    const { email, password, first_name, last_name } = value;
    const formData = {
      ...value,
      email: email.toLowerCase().trim(),
      password: password.trim(),
      first_name: first_name.trim(),
      last_name: last_name.trim()
    };
    this.props.userSignUp(formData, () => {
      window.location.href = '/cms/scenario';
    });
  }

  renderInputItems() {
    const items = [
      { name: 'email', type: 'email' },
      { name: 'password', type: 'password' },
      { name: 'first_name', type: 'text' },
      { name: 'last_name', type: 'text' }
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
        <div className={styles.FormContainer}>
          <div>
            {this.renderInputItems()}
          </div>
          <div>
            <p>Photo</p>
            <Upload
              name='avatar'
              listType='picture-card'
              showUploadList={false}
            >
              <Icon type='plus' />
            </Upload>
          </div>
        </div>
        <p className={styles.ErrorMessage}>{message}</p>
        <Button
          type='primary'
          htmlType='submit'
          className={styles.SignupButton}
        >
          Create
        </Button>
        <Button onClick={this.props.onClose}>Cancel</Button>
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
  if (!value.first_name) {
    errors.first_name = 'First name is required!';
  }
  if (!value.last_name) {
    errors.last_name = 'Last name is required!';
  }
  if (value.password && value.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }
  return errors;
};

function mapStateToProps({ auth_message }) {
  return {
    auth_message
  };
};


export default compose(withRouter, connect(mapStateToProps, { userSignUp }), reduxForm({ validate, form: 'value' }))(SignupForm);
