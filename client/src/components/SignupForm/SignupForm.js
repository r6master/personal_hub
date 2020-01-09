import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input } from 'antd';
import { userSignup, resetAuthMessage } from '../../actions';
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
    this.state = {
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
        const { email, password, first_name, last_name } = value;
        const formData = {
          ...value,
          email: email.toLowerCase().trim(),
          password: password.trim(),
          first_name: first_name.trim(),
          last_name: last_name.trim()
        };
        this.setState({ isSubmitting: true });
        this.props.userSignup(formData, () => {
          window.location.href = '/home';
        });
      }
    });
  };

  renderInputFields(getFieldDecorator, getFieldError) {
    return FIELDS.map(({ type, placeholder, name }) => (
      <Form.Item
        hasFeedback
        help={this.props.auth_message[name] || getFieldError(name)}
        key={name}
        validateStatus={this.props.auth_message[name] || getFieldError(name) ? 'error' : ''}
      >
        {getFieldDecorator(name, {
          rules: [{ required: true, message: `Please Enter Your ${placeholder}` }]
        })(
          <Input
            type={type}
            autoComplete='off'
            className={styles.Input}
            onFocus={e => e.target.select()}
            placeholder={placeholder}
          />
        )}
      </Form.Item>
    ));
  }

  render() {
    const { getFieldDecorator, getFieldError, isFieldTouched } = this.props.form;
    FIELDS.forEach(({ name }) => {
      if (isFieldTouched(name) && getFieldError(name)) {
        this.props.resetAuthMessage();
      }
    });

    return (
      <Form onSubmit={this.handleFormSubmit}>
        {this.renderInputFields(getFieldDecorator, getFieldError)}
        <Form.Item>
          <Button
            htmlType='submit'
            loading={this.state.isSubmitting}
            type='primary'
            className={styles.SignupButton}
          >
            Sign Up
          </Button>
          <Button onClick={this.props.onClose}>Cancel</Button>
        </Form.Item>
      </Form>
    );
  }
}

function mapStateToProps({ auth_message }) {
  return {
    auth_message
  };
}

export default connect(mapStateToProps, { userSignup, resetAuthMessage })(Form.create({ name: 'signup' })(SignupForm));