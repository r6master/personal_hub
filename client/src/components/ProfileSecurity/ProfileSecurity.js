import React, { Component } from 'react';
import { Button, Form, Input, message } from 'antd';
import styles from './ProfileSecurity.module.css';

class ProfileSecurity extends Component {
  constructor(props) {
    super(props);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handlePasswordValidation = this.handlePasswordValidation.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        try {
          console.log(value)
          message.success('Content successfully updated');
        } catch (err) {
          this.setState({ isSubmitting: false });
          message.error('Something went wrong! Content could not be modified');
        }
      }
    });
  }

  handlePasswordValidation(_rule, value, callback) {
    if (value && value !== this.props.form.getFieldValue('new_password')) {
      console.log(value);
      callback('Please match the passwords');
    } else {
      callback();
    }
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
        <Form.Item label='Current Password'>
          {getFieldDecorator('current_password')(
            <Input
              autoComplete='off'
              className={styles.Input}
              type='password'
            />
          )}
        </Form.Item>
        <Form.Item label='New Password'>
          {getFieldDecorator('new_password', {
            rules: [{ required: true, message: 'Password must be at least 6 characters in length', min: 6, whitespace: true }]
          })(
            <Input
              autoComplete='off'
              className={styles.Input}
              type='password'
            />
          )}
        </Form.Item>
        <Form.Item label='Repeat New Password'>
          {getFieldDecorator('new_password_repeat', {
            rules: [{ validator: this.handlePasswordValidation }]
          })(
            <Input
              autoComplete='off'
              className={styles.Input}
              type='password'
            />
          )}
        </Form.Item>
        <Button
          disabled={!isFieldsTouched()}
          htmlType='submit'
          type='primary'
        >
          Save
        </Button>
      </Form>
    );
  }
}

export default Form.create({ name: 'modify-password' })(ProfileSecurity);