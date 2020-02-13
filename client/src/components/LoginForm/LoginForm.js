import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input } from 'antd';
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
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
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
          password: password.trim()
        };

        try {
          const request = await axios.post('/api/login', formData);
          const { data } = request;

          localStorage.setItem('token', data.token);
          this.setState({ isSubmitting: false });

          window.location.href = '/home';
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
  };

  resetFieldError(field) {
    this.setState({ [`${field}Error`]: null });
  }

  renderFormItem() {
    const { getFieldDecorator, getFieldError } = this.props.form;

    return FIELDS.map(({ icon, name, placeholder }) => (
      <Form.Item
        hasFeedback
        help={this.state[`${name}Error`] || getFieldError(name)}
        key={name}
        validateStatus={this.state[`${name}Error`] || getFieldError(name) ? 'error' : ''}
      >
        {getFieldDecorator(name, {
          rules: [{ required: true, message: `${placeholder} is required` }]
        })(
          <Input
            autoComplete='off'
            className={styles.Input}
            onChange={() => this.resetFieldError(name)}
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
      </Form>
    );
  }
}

export default Form.create({ name: 'login' })(LoginForm);