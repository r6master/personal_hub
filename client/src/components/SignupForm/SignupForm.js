import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Input } from 'antd';
import styles from './SignupForm.module.css';

const FIELDS = [
  { type: 'email', placeholder: 'Email', name: 'email' },
  { type: 'password', placeholder: 'Password', name: 'password' },
  { type: 'password', placeholder: 'Repeat password', name: 'repeat-password' },
  { type: 'text', placeholder: 'First Name', name: 'first_name' },
  { type: 'text', placeholder: 'Last Name', name: 'last_name' }
];

class SignupForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      errorMsg: null,
      isSubmitting: false,
      isUploading: false,
      file: null,
      imagePreviewUrl: null,
      uploadProgress: 0
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handlePasswordValidation = this.handlePasswordValidation.bind(this);
    this.resetFieldError = this.resetFieldError.bind(this);
  }

  componentWillUnmount() {
    this.setState({ isSubmitting: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { email, password, first_name, last_name } = value;
        const formData = {
          email: email.toLowerCase().trim(),
          password: password.trim(),
          first_name: first_name.trim(),
          last_name: last_name.trim()
        };

        try {
          await axios.post('/api/signup', formData);
          await axios.post('/api/request_verification', { email: formData.email, first_name: formData.first_name });
          this.setState({ isSubmitting: false });
          this.props.onUserCreate(formData.email, formData.first_name);
        } catch (err) {
          const errorMsg = err.response.data;
          this.setState({
            errorMsg,
            isSubmitting: false
          });
        }
      }
    });
  };

  handlePasswordValidation(_rule, value, callback) {
    if (value && value !== this.props.form.getFieldValue('password')) {
      callback('please match the passwords');
    } else {
      callback();
    }
  }

  resetFieldError() {
    this.setState({ errorMsg: null });
  }

  renderInputFields() {
    const { getFieldDecorator, getFieldError } = this.props.form;

    return FIELDS.map(({ type, placeholder, name }) => (
      <Form.Item
        hasFeedback
        help={name === 'email' ? (this.state.errorMsg || getFieldError(name)) : getFieldError(name)}
        key={name}
        validateStatus={(name === 'email' && this.state.errorMsg) ? 'error' : getFieldError(name) ? 'error' : ''}
      >
        {getFieldDecorator(name, {
          rules: [
            { required: true, min: name === 'password' && 6, whitespace: true },
            { validator: name === 'repeat-password' && this.handlePasswordValidation }
          ]
        })(
          <Input
            autoComplete='off'
            className={styles.Input}
            onChange={name === 'email' && this.resetFieldError}
            onFocus={e => e.target.select()}
            placeholder={placeholder}
            type={type}
          />
        )}
      </Form.Item>
    ));
  }

  render() {
    return (
      <Form
        className={styles.FormContainer}
        onSubmit={this.handleFormSubmit}
      >
        <div>
          {this.renderInputFields()}
          <div>
            <p>
              By signing up, I accept the <a href='/'>Intellian Cloud Terms of Service</a> and acknowledge the <a href='/'>Privacy Policy</a>.
            </p>
          </div>
          <Form.Item>
            <Button
              className={styles.SignupButton}
              htmlType='submit'
              icon='user-add'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Sign Up
            </Button>
            <Button icon='close' onClick={this.props.onCancel}>Cancel</Button>
          </Form.Item>
        </div>
      </Form>
    );
  }
}

export default Form.create({ name: 'signup' })(SignupForm);