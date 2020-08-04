import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Avatar, Button, Form, Input, Popconfirm, Upload, notification } from 'antd';
import { authorizeRequest, fetchToken } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import { changeUserProfileUrl, deleteUserProfileUrl, fetchCurrentUserData } from '../../actions';
import styles from './Profile.module.css';

class Profile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isChanged: false,
      isHovering: false,
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleUploadChange = this.handleUploadChange.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleProfileDelete = this.handleProfileDelete.bind(this);
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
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
          await axios.put('/api/profile', formData, authorizeRequest());
          this.props.fetchCurrentUserData();
          notification.success({ message: 'Information has been successfully updated' });
        } catch (err) {
          notification.error({ message: 'Changes could not be saved' });
        }
        this.setState({ isChanged: false, isSubmitting: false });
      }
    });
  }

  async handleUploadChange({ fileList }) {
    const { id, profile_url } = this.props.current_user.data;
    const file = fileList.slice(-1);
    const blob = await getBase64Async(file[0].originFileObj);
    const request = await axios.put('/api/profile_pic', { id, blob, profile_url, name: file[0].name, type: file[0].type }, authorizeRequest());
    await this.props.changeUserProfileUrl(request.data);
    return notification.success({ message: 'Profile picture has been updated' });
  }

  handleInputChange() {
    this.setState({ isChanged: true });
  }

  async handleProfileDelete() {
    const { id, profile_url } = this.props.current_user.data;
    await axios.delete('/api/profile_pic', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id, profile_url } });
    await this.props.deleteUserProfileUrl();
    return notification.success({ message: 'Profile picture has been removed' });
  }

  handleMouseEnter() {
    this.setState({ isHovering: true });
  }

  handleMouseLeave() {
    this.setState({ isHovering: false });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    const { first_name, last_name, profile_url, email, title, telephone } = this.props.current_user.data;
    return (
      <div className={styles.Container}>
        <div>
          <Avatar
            className={styles.UserAvatar}
            icon='user'
            onMouseEnter={this.handleMouseEnter}
            onMouseLeave={this.handleMouseLeave}
            size={200}
            src={`/${profile_url}`}
          />
          {this.state.isHovering
            ? (
              <div
                className={styles.Dimmer}
                onMouseEnter={this.handleMouseEnter}
                onMouseLeave={this.handleMouseLeave}
              >
                <div className={styles.UploadButtonContainer}>
                  <Upload
                    action='/api/profile_pic'
                    beforeUpload={() => false}
                    onChange={this.handleUploadChange}
                    showUploadList={false}
                  >
                    <Button
                      className={styles.UploadButton}
                      icon='camera'
                      size='large'
                      shape='circle'
                      type='primary'
                    />
                  </Upload>
                  {profile_url && (
                    <Popconfirm
                      placement='right'
                      title='Are you sure you want to remove your profile picture?'
                      onConfirm={this.handleProfileDelete}
                      okText='Yes'
                      cancelText='No'
                    >
                      <Button
                        icon='delete'
                        shape='circle'
                        size='large'
                        type='danger'
                      />
                    </Popconfirm>
                  )}
                </div>
              </div>
            )
            : null}
        </div>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Email'>
            <Input
              className={styles.Input}
              disabled
              value={email}
            />
          </Form.Item>
          <Form.Item required label='First Name'>
            {getFieldDecorator('first_name', {
              rules: [{ required: true, message: 'First name is required' }],
              initialValue: first_name
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={this.handleInputChange}
              />
            )}
          </Form.Item>
          <Form.Item required label='Last Name'>
            {getFieldDecorator('last_name', {
              rules: [{ required: true, message: 'Last name is required' }],
              initialValue: last_name
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={this.handleInputChange}
              />
            )}
          </Form.Item>
          <Form.Item label='Title'>
            {getFieldDecorator('title', {
              initialValue: title
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={this.handleInputChange}
              />
            )}
          </Form.Item>
          <Form.Item label='Telephone'>
            {getFieldDecorator('telephone', {
              initialValue: telephone
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={this.handleInputChange}
              />
            )}
          </Form.Item>
          <Button
            disabled={!isFieldsTouched() || !this.state['isChanged' || 'isSubmitting']}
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

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { changeUserProfileUrl, deleteUserProfileUrl, fetchCurrentUserData })(Form.create({ name: 'profile-edit' })(Profile));