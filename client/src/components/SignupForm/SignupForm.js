import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input, Upload, Progress } from 'antd';
import styles from './SignupForm.module.css';

const FIELDS = [
  { type: 'email', placeholder: 'Email', name: 'email', icon: 'mail' },
  { type: 'password', placeholder: 'Password', name: 'password', icon: 'lock' },
  { type: 'text', placeholder: 'First Name', name: 'first_name', icon: 'user' },
  { type: 'text', placeholder: 'Last Name', name: 'last_name', icon: 'user' }
];

class SignupForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      errorMsg: null,
      isSubmitting: false,
      isUploading: false,
      file: null,
      imagePreviewUrl: null,
      uploadProgress: 0
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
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
        const { email, password, first_name, last_name } = value;
        const formData = new FormData();
        const jsonData = {
          ...value,
          email: email.toLowerCase().trim(),
          password: password.trim(),
          first_name: first_name.trim(),
          last_name: last_name.trim()
        };

        if (this.state.file) {
          formData.append('profile_pic', this.state.file[0].originFileObj);
        }
        formData.append('data', JSON.stringify(jsonData));

        try {
          const request = await axios.post('/api/signup', formData);
          const { data } = request;

          localStorage.setItem('token', data.token);
          this.setState({ isSubmitting: false });

          window.location.href = '/home';
        } catch (err) {
          const errorMsg = err.response.data;
          this.setState({
            errorMsg,
            isSubmitting: false
          });
        }
      }
    });
  };

  resetFieldError() {
    this.setState({ errorMsg: null });
  }

  renderInputFields() {
    const { getFieldDecorator, getFieldError } = this.props.form;

    return FIELDS.map(({ type, placeholder, name, icon }) => (
      <Form.Item
        hasFeedback
        help={name === 'email' ? (this.state.errorMsg || getFieldError(name)) : getFieldError(name)}
        key={name}
        validateStatus={(name === 'email' && this.state.errorMsg) ? 'error' : getFieldError(name) ? 'error' : ''}
      >
        {getFieldDecorator(name, {
          rules: [{
            required: true,
            min: name === 'password' && 6,
            whitespace: true
          }]
        })(
          <Input
            autoComplete='off'
            className={styles.Input}
            onChange={name === 'email' && this.resetFieldError}
            onFocus={e => e.target.select()}
            placeholder={placeholder}
            prefix={<Icon type={icon} />}
            type={type}
          />
        )}
      </Form.Item>
    ));
  }

  renderUploader() {
    const UploadButton = () => (
      <Button
        ghost
        icon={this.state.isUploading ? 'loading' : 'upload'}
        type='primary'
      >
        {this.state.isUploading ? 'Please wait...' : 'Upload'}
      </Button>
    );

    return (
      <Upload
        action='/api/profile_pic'
        beforeUpload={() => false}
        name='profile_pic'
        onChange={({ fileList }) => {
          const reader = new FileReader();
          reader.onloadend = () => this.setState({ imagePreviewUrl: reader.result });

          this.setState({ file: fileList }, () => {
            if (this.state.file.length > 0) {
              reader.readAsDataURL(fileList[0].originFileObj);
            }
          });
        }}
        onRemove={() => this.setState({ file: [], imagePreviewUrl: null })}
      >
        {this.state.imagePreviewUrl ? <img alt='profile' src={this.state.imagePreviewUrl} width={200} /> : <UploadButton />}
      </Upload >
    );
  }

  renderUploadProgress() {
    if (this.state.isUploading) {
      return (
        <Progress
          percent={this.state.uploadProgress}
          showInfo={false}
          size='small'
          status='active'
          strokeColor='#3f51b5'
        />
      );
    }

    return null;
  }

  render() {
    return (
      <Form
        className={styles.FormContainer}
        onSubmit={this.handleFormSubmit}
      >
        <div>
          {this.renderInputFields()}
          <Form.Item>
            <Button
              className={styles.SignupButton}
              htmlType='submit'
              icon='user-add'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Sign Up
            </Button>
            <Button icon='close' onClick={this.props.onClose}>Cancel</Button>
          </Form.Item>
        </div>
        <div>
          {this.renderUploader()}
          {this.renderUploadProgress()}
        </div>
      </Form>
    );
  }
}

export default Form.create({ name: 'signup' })(SignupForm);