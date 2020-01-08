import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input } from 'antd';
import { userLogin } from '../../actions';

class LoginForm extends Component {
  constructor(props) {
    super(props);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields((err, value) => {
      if (!err) {
        const { email, password } = value;
        const formData = {
          ...value,
          email: email.toLowerCase().trim(),
          password: password.trim()
        };
        this.props.userLogin(formData, () => {
          window.location.href = '/home';
        });
      }
    });
  };

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
        <Form.Item>
          {getFieldDecorator('email', {
            rules: [{ required: true, message: 'Please Enter Your Email' }]
          })(
            <Input
              type='email'
              placeholder='Email'
              autoComplete='off'
            />
          )}
        </Form.Item>
        <Form.Item>
          {getFieldDecorator('password', {
            rules: [{ required: true, message: 'Please Enter Your Password' }]
          })(
            <Input
              type='password'
              placeholder='Password'
              autoComplete='off'
            />
          )}
        </Form.Item>
        <Form.Item>
          <Button
            block
            type='primary'
            htmlType='submit'
          >
            Log in
          </Button>
        </Form.Item>
      </Form>
    );
  }
}

export default connect(null, { userLogin })(Form.create({ name: 'login' })(LoginForm));