import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Icon, Input, Upload, message, Progress } from 'antd';
import { userSignup, resetAuthMessage } from '../../actions';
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
      isSubmitting: false,
      isUploading: false,
      imagePath: null,
      imageUrl: null,
      imageType: null,
      uploadProgress: 0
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
          last_name: last_name.trim(),
          image_url: this.state.imageUrl,
          image_type: this.state.imageType
        };
        this.setState({ isSubmitting: true });
        this.props.userSignup(formData, () => {
          window.location.href = '/home';
        });
      }
    });
  };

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

  renderInputFields(getFieldDecorator) {
    return FIELDS.map(({ type, placeholder, name, icon }) => (
      <Form.Item key={name}>
        {getFieldDecorator(name, {
          rules: [{
            required: true,
            min: name === 'password' && 6,
            whitespace: true
          }]
        })(
          <Input
            type={type}
            autoComplete='off'
            className={styles.Input}
            onFocus={e => e.target.select()}
            placeholder={placeholder}
            prefix={<Icon type={icon} />}
          />
        )}
      </Form.Item>
    ));
  }

  renderUploader() {
    const UploadButton = (
      <div>
        <Icon type={this.state.isUploading ? 'loading' : 'picture'} />
        <p>{this.state.isUploading ? 'Please wait...' : 'Upload'}</p>
      </div>
    );

    return (
      <Upload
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
    const { getFieldDecorator, getFieldError, isFieldTouched } = this.props.form;

    FIELDS.forEach(({ name }) => {
      if (isFieldTouched(name) && getFieldError(name)) {
        this.props.resetAuthMessage();
      }
    });

    return (
      <Form
        className={styles.FormContainer}
        onSubmit={this.handleFormSubmit}
      >
        <div>
          {this.renderInputFields(getFieldDecorator, getFieldError)}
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

function mapStateToProps({ auth_message }) {
  return {
    auth_message
  };
}

export default connect(mapStateToProps, { userSignup, resetAuthMessage })(Form.create({ name: 'signup' })(SignupForm));