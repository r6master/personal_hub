import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input } from 'antd';
import { userSignup } from '../../actions';
import styles from './SignupForm.module.css';

const FIELDS = [
  { type: 'email', placeholder: 'Email', name: 'email' },
  { type: 'password', placeholder: 'Password', name: 'password' },
  { type: 'text', placeholder: 'First Name', name: 'first_name' },
  { type: 'text', placeholder: 'Last Name', name: 'last_name' }
];

class SignupForm extends Component {
  constructor(props) {
    super(props);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields((err, value) => {
      if (!err) {
        const { email, password, first_name, last_name } = value;
        const formData = {
          ...value,
          email: email.toLowerCase().trim(),
          password: password.trim(),
          first_name: first_name.trim(),
          last_name: last_name.trim()
        };
        this.props.userSignup(formData, () => {
          window.location.href = '/home';
        });
      }
    });
  };

  renderInputFields() {
    const { getFieldDecorator } = this.props.form;

    return FIELDS.map(({ type, placeholder, name }) => (
      <Form.Item key={name}>
        {getFieldDecorator(name, {
          rules: [{ required: true, message: `Please Enter Your ${placeholder}` }]
        })(
          <Input
            type={type}
            autoComplete='off'
            className={styles.Input}
            placeholder={placeholder}
          />
        )}
      </Form.Item>
    ));
  }

  render() {
    return (
      <Form onSubmit={this.handleFormSubmit}>
        {this.renderInputFields()}
        <Form.Item>
          <Button
            type='primary'
            htmlType='submit'
            className={styles.SignupButton}
          >
            Signup
          </Button>
          <Button onClick={this.props.onClose}>Cancel</Button>
        </Form.Item>
      </Form>
    );
  }
}

export default connect(null, { userSignup })(Form.create({ name: 'signup' })(SignupForm));