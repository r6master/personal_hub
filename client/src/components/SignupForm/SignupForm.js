import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input, Upload, message, Progress } from 'antd';
import styles from './SignupForm.module.css';

function getBase64(img, callback) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

function beforeUpload(file) {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt2M = file.size / 1024 / 1024 < 2;

  if (!isJpgOrPng) {
    message.error('You can only upload PNG/JPG/JPEG file');
  }

  if (!isLt2M) {
    message.error('Image size must be smaller than 2MB');
  }

  return isJpgOrPng && isLt2M;
}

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
      imagePath: null,
      imageUrl: null,
      imageType: null,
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
        const formData = {
          ...value,
          email: email.toLowerCase().trim(),
          password: password.trim(),
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          image_url: this.state.imageUrl,
          image_type: this.state.imageType
        };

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

  handleUploadChange = info => {
    if (info.file.status === 'uploading') {
      this.setState({
        isUploading: true,
        uploadProgress: info.file.percent
      });
    }

    if (info.file.status === 'done') {
      getBase64(info.file.originFileObj, imageUrl => (
        this.setState({
          imageUrl,
          imageType: info.file.type,
          isUploading: false,
        })
      ));
    }
  };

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
    const UploadButton = (
      <div>
        <Icon type={this.state.isUploading ? 'loading' : 'upload'} />
        <p>{this.state.isUploading ? 'Please wait...' : 'Upload'}</p>
      </div>
    );

    return (
      <Upload
      className={styles.ProfilePic}
        action='https://www.mocky.io/v2/5e43befc31000024413b0133'
        beforeUpload={beforeUpload}
        listType='picture-card'
        name='profile-pic'
        onChange={this.handleUploadChange}
        showUploadList={false}
      >
        {this.state.imageUrl ? <img src={this.state.imageUrl} alt='profile' style={{ width: '100%' }} /> : UploadButton}
      </Upload>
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