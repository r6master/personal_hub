import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input, Modal, Typography } from 'antd';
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
      isBannedModalVisible: false,
      isVerificationModalVisible: false,
      isSubmitting: false,
      unVerifiedEmail: null,
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleBannedModalClose = this.handleBannedModalClose.bind(this);
    this.handleVerificationModalClose = this.handleVerificationModalClose.bind(
      this
    );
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
          email: email.toLowerCase().trim(),
          password: password.trim(),
          module_id: '64602e22-d285-4b24-a7c7-3d1a7457d41c',
          ip_address: '',
          mac_address: '',
        };

        try {
          const request = await axios.put('/api/login', formData);
          const { data } = request;
          if (data.message === 'Email is not verified') {
            this.setState({
              isVerificationModalVisible: true,
              isSubmitting: false,
              unVerifiedEmail: email,
            });
          } else if (data.message === 'Your account has been banned') {
            this.setState({
              isBannedModalVisible: true,
              isSubmitting: false,
            });
          } else {
            localStorage.setItem('__ZINNOHUB_TOKEN__', data.token);
            window.location.href = '/';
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

  handleVerificationModalClose() {
    this.setState({ isVerificationModalVisible: false });
  }

  handleBannedModalClose() {
    this.setState({ isBannedModalVisible: false });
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
          isVisible={this.state.isVerificationModalVisible}
          unVerifiedEmail={this.state.unVerifiedEmail}
          onCancel={this.handleVerificationModalClose}
        />
        <Modal
          title='Your account has been banned'
          onOk={this.handleBannedModalClose}
          onCancel={this.handleBannedModalClose}
          okButtonProps={{ icon: 'check' }}
          okText='Ok'
          cancelText='Close'
          cancelButtonProps={{ icon: 'close' }}
          visible={this.state.isBannedModalVisible}
        >
          <Typography>
            Your access to zinnoHUB has been denied because your administrator
            has banned your account. Please contact the system administrator.
          </Typography>
        </Modal>
        <Modal
          title='Reset Password'
          onOk={this.handleResetPasswordModalOk}
          onCancel={this.handleResetPasswordModalCancel}
          okButtonProps={{
            icon: 'mail',
            loading: this.state.isSending,
          }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          visible={this.state.isResetPasswordModalVisible}
        ></Modal>
      </Form>
    );
  }
}

export default Form.create({ name: 'login' })(LoginForm);
