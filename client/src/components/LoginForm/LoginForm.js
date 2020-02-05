import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Icon, Input } from 'antd';
import { userLogin, resetAuthMessage } from '../../actions';
import styles from './LoginForm.module.css';

const FIELDS = [
  { icon: 'mail', name: 'email', placeholder: 'Email' },
  { icon: 'lock', name: 'password', placeholder: 'Password' },
];

class LoginForm extends Component {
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
        const { email, password } = value;
        const formData = {
          ...value,
          email: email.toLowerCase().trim(),
          password: password.trim()
        };
        this.setState({ isSubmitting: true });
        await this.props.userLogin(formData, () => {
          window.location.href = '/home';
        });
        this.setState({ isSubmitting: false });
      }
    });
  };

  renderFormItem(getFieldDecorator, getFieldError) {
    return FIELDS.map(({ icon, name, placeholder }) => (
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
            autoComplete='off'
            className={styles.Input}
            onChange={this.props.resetAuthMessage}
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
    const { getFieldDecorator, getFieldError, isFieldTouched } = this.props.form;
    FIELDS.forEach(({ name }) => {
      if (isFieldTouched(name) && getFieldError(name)) {
        this.props.resetAuthMessage();
      }
    });

    return (
      <Form onSubmit={this.handleFormSubmit}>
        {this.renderFormItem(getFieldDecorator, getFieldError)}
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

function mapStateToProps({ auth_message }) {
  return {
    auth_message
  };
}

export default connect(mapStateToProps, { userLogin, resetAuthMessage })(Form.create({ name: 'login' })(LoginForm));