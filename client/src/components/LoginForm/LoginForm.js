import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input } from 'antd';
import EmailVerificationModal from '../Modals/EmailVerificationModal';
import styles from './LoginForm.module.css';

const FIELDS = [
  { icon: 'mail', name: 'email', placeholder: 'Email' },
  { icon: 'lock', name: 'password', placeholder: 'Password' },
];

class LoginForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      emailError: null,
      passwordError: null,
      isModalVisible: false,
      isSubmitting: false,
      unVerifiedEmail: null,
      unVerifiedUser: null,
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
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
        const { email, password } = value;
        const formData = {
          ...value,
          email: email.toLowerCase().trim(),
          password: password.trim(),
        };

        try {
          const request = await axios.post('/api/login', formData);
          const { data } = request;

          if (data.is_email_auth) {
            localStorage.setItem('token', data.token);
            window.location.href = '/';
          } else {
            this.setState({
              isModalVisible: true,
              isSubmitting: false,
              unVerifiedUser: data.first_name,
              unVerifiedEmail: data.email,
            });
          }
        } catch (err) {
          const errorMsg = err.response.data;

          if (errorMsg.includes('Email')) {
            this.setState({ emailError: errorMsg });
          } else {
            this.setState({ passwordError: errorMsg });
          }

          this.setState({ isSubmitting: false });
        }
      }
    });
  }

  handleModalClose() {
    this.setState({ isModalVisible: false });
  }

  resetFieldError(e) {
    this.setState({ [`${e.target.name}Error`]: null });
  }

  renderFormItem() {
    const { getFieldDecorator, getFieldError } = this.props.form;

    return FIELDS.map(({ icon, name, placeholder }) => (
      <Form.Item
        hasFeedback
        help={this.state[`${name}Error`] || getFieldError(name)}
        key={name}
        validateStatus={
          this.state[`${name}Error`] || getFieldError(name) ? 'error' : ''
        }
      >
        {getFieldDecorator(name, {
          rules: [{ required: true, message: `${placeholder} is required` }],
        })(
          <Input
            autoComplete='off'
            className={styles.Input}
            name={name}
            onChange={this.resetFieldError}
            onFocus={e => e.target.select()}
            placeholder={placeholder}
            prefix={<Icon type={icon} />}
            type={name}
          />
        )}
      </Form.Item>
    ));
  }

  render() {
    return (
      <Form onSubmit={this.handleFormSubmit}>
        {this.renderFormItem()}
        <Form.Item>
          <Button
            block
            htmlType='submit'
            icon='login'
            loading={this.state.isSubmitting}
            type='primary'
          >
            Log in
          </Button>
        </Form.Item>
        <EmailVerificationModal
          isVisible={this.state.isModalVisible}
          unVerifiedUser={this.state.unVerifiedUser}
          unVerifiedEmail={this.state.unVerifiedEmail}
          onCancel={this.handleModalClose}
        />
      </Form>
    );
  }
}

export default Form.create({ name: 'login' })(LoginForm);
