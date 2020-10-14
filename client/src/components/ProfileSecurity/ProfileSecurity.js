import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Input, notification } from 'antd';
import { authorizeRequest } from '../../utils/token';
import withAuth from '../../hocs/withAuth';
import styles from './ProfileSecurity.module.css';

class ProfileSecurity extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isIncorrect: false,
      isSubmitting: false,
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handlePasswordValidation = this.handlePasswordValidation.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        try {
          const request = await axios.put(
            '/api/update_password',
            value,
            authorizeRequest()
          );
          if (request.data.message.includes('Error'))
            return this.setState({ isIncorrect: true });
          notification.success({ message: 'Password successfully updated' });
          this.props.form.resetFields();
        } catch (err) {
          notification.error({ message: 'Password could not be updated' });
        }
        this.setState({ isSubmitting: false });
      }
    });
  }

  handlePasswordValidation(_rule, value, callback) {
    if (value && value !== this.props.form.getFieldValue('new_password')) {
      callback('Please match the passwords');
    } else {
      callback();
    }
  }

  handleInputChange() {
    this.setState({ isIncorrect: false });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <div className={styles.Container}>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item
            label='Current Password'
            validateStatus={this.state.isIncorrect ? 'error' : ''}
            help={this.state.isIncorrect ? 'Current password is incorrect' : ''}
          >
            {getFieldDecorator('current_password')(
              <Input
                autoComplete='off'
                className={styles.Input}
                type='password'
                onChange={this.handleInputChange}
              />
            )}
          </Form.Item>
          <Form.Item label='New Password'>
            {getFieldDecorator('new_password', {
              rules: [
                {
                  required: true,
                  message: 'Password must be at least 6 characters in length',
                  min: 6,
                  whitespace: true,
                },
              ],
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                type='password'
              />
            )}
          </Form.Item>
          <Form.Item required label='Repeat New Password'>
            {getFieldDecorator('new_password_repeat', {
              rules: [{ validator: this.handlePasswordValidation }],
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                type='password'
              />
            )}
          </Form.Item>
          <Button
            disabled={!isFieldsTouched() && !this.state.isSubmitting}
            htmlType='submit'
            icon='save'
            type='primary'
          >
            Save
          </Button>
        </Form>
      </div>
    );
  }
}

export default withAuth(
  Form.create({ name: 'modify-password' })(ProfileSecurity)
);
