import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Avatar, Button, Form, Input, Upload, message } from 'antd';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async'
import styles from './Profile.module.css';

class Profile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isChanged: false,
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleUploadChange = this.handleUploadChange.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });

        try {
          const formData = {
            ...value,
            id: this.props.current_user.data.id
          };
          await axios.post('/api/profile', formData, authorizeRequest());
          message.success('Information has been successfully updated');
        } catch (err) {
          message.error('Unexpected error! Changes could not be saved');
        }
        this.setState({ isChanged: false, isSubmitting: false });
      }
    });
  }

  async handleUploadChange(info) {
    const { id, profile_url } = this.props.current_user.data;

    if (info.file.status === 'uploading') {
      this.setState({
        isUploading: true,
        uploadProgress: info.file.percent
      });
    }

    if (info.file.status === 'done') {
      const blob = await getBase64Async(info.file.originFileObj);
      console.log(blob);
    }
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    const { first_name, last_name, profile_url, email, title, telephone } = this.props.current_user.data;
    return (
      <>
        <div>
          <Avatar
            className={styles.UserAvatar}
            icon='user'
            size={200}
          />
          <div className={styles.UploadButtonContainer}>
            <Upload
              action='/api/profile_pic'
              beforeUpload={false}
              name='profile-pic'
              onChange={this.handleUploadChange}
              showUploadList={false}
            >
              <Button
                className={styles.UploadButton}
                icon={'camera'}
                size='large'
                shape='circle'
                type='primary'
              />
            </Upload>
          </div>
        </div>
        <p>{first_name} {last_name}</p>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Email'>
            <Input
              className={styles.Input}
              disabled
              value={email}
            />
          </Form.Item>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
              initialValue: title
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={() => this.setState({ isChanged: true })}
              />
            )}
          </Form.Item>
          <Form.Item label='Contact'>
            {getFieldDecorator('telephone', {
              initialValue: telephone
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={() => this.setState({ isChanged: true })}
              />
            )}
          </Form.Item>
          <Button
            disabled={!isFieldsTouched() || !this.state['isChanged' || 'isSubmitting']}
            htmlType='submit'
            type='primary'
          >
            Save
          </Button>
        </Form>
      </>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps)(Form.create({ name: 'profile-edit' })(Profile));