import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input } from 'antd';
import styles from './SignupForm.module.css';

const FIELDS = [
  { type: 'email', placeholder: 'Email', name: 'email', icon: 'mail' },
  { type: 'password', placeholder: 'Password', name: 'password', icon: 'lock' },
  { type: 'text', placeholder: 'First Name', name: 'first_name', icon: 'user' },
  { type: 'text', placeholder: 'Last Name', name: 'last_name', icon: 'user' }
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
          const request = await axios.post('/api/signup', formData);
          const { data } = request;

          localStorage.setItem('token', data.token);
          this.setState({ isSubmitting: false });

          window.location.href = '/';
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

  resetFieldError() {
    this.setState({ errorMsg: null });
  }

  renderInputFields() {
    const { getFieldDecorator, getFieldError } = this.props.form;

    return FIELDS.map(({ type, placeholder, name, icon }) => (
      <Form.Item
        hasFeedback
        help={name === 'email' ? (this.state.errorMsg || getFieldError(name)) : getFieldError(name)}
        key={name}
        validateStatus={(name === 'email' && this.state.errorMsg) ? 'error' : getFieldError(name) ? 'error' : ''}
      >
        {getFieldDecorator(name, {
          rules: [{
            required: true,
            min: name === 'password' && 6,
            whitespace: true
          }]
        })(
          <Input
            autoComplete='off'
            className={styles.Input}
            onChange={name === 'email' && this.resetFieldError}
            onFocus={e => e.target.select()}
            placeholder={placeholder}
            prefix={<Icon type={icon} />}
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
            <Button icon='close' onClick={this.props.onClose}>Cancel</Button>
          </Form.Item>
        </div>
      </Form>
    );
  }
}

export default Form.create({ name: 'signup' })(SignupForm);