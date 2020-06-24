import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input, Modal } from 'antd';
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
      unVerifiedEmail: null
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

          if (data.is_auth_email) {
            localStorage.setItem('token', data.token);
            window.location.href = '/';
          }

          this.setState({ isModalVisible: true, isSubmitting: false, unVerifiedEmail: data.email });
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
        <Modal
          centered
          footer={null}
          visible={this.state.isModalVisible}
          onCancel={() => this.setState({ isModalVisible: false })}
          onOk={() => this.setState({ isModalVisible: false })}
        >
          <h3><Icon type='mail' /> Please verify your e-mail to finish signing up</h3>
          <p>Verification e-mail is sent to {this.state.unVerifiedEmail}</p>
          <p>Please check your inbox</p>
          <Button
            ghost
            size='small'
            type='primary'
          >
            Resend verification
          </Button>
        </Modal>
      </Form>
    );
  }
}

export default Form.create({ name: 'login' })(LoginForm);