import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import {
  Avatar,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  notification,
} from 'antd';
import { authorizeRequest, fetchToken } from '../../utils/token';
import withAuth from '../../hocs/withAuth';
import {
  changeUserProfileUrl,
  deleteUserProfileUrl,
  fetchCurrentUserData,
} from '../../actions';
import AvatarEditorModal from '../Modals/AvatarEditorModal';
import styles from './Profile.module.css';

const deleteCancelButtonProps = { icon: 'close' };
const deleteOkButtonProps = { icon: 'delete', type: 'danger' };

class Profile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isAvatarEditorModalVisible: false,
      isChanged: false,
      isHovering: false,
      isSubmitting: false,
      isDeleteModalOpen: false,
      password: null,
      repeatPassword: null,
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleImageUpload = this.handleImageUpload.bind(this);
    this.handleImageDelete = this.handleImageDelete.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.handleProfileModalOpen = this.handleProfileModalOpen.bind(this);
    this.handleProfileModalClose = this.handleProfileModalClose.bind(this);
    this.handleProfileModalOk = this.handleProfileModalOk.bind(this);
    this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
    this.handldeDeleteModalClose = this.handldeDeleteModalClose.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handlePasswordChange = this.handlePasswordChange.bind(this);
    this.handleRepeatPasswordChange = this.handleRepeatPasswordChange.bind(
      this
    );
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        try {
          const formData = {
            ...value,
            id: this.props.current_user.data.id,
          };
          await axios.put('/api/profile', formData, authorizeRequest());
          this.props.fetchCurrentUserData();
          notification.success({
            message: 'Information has been successfully updated',
          });
        } catch (err) {
          notification.error({ message: 'Changes could not be saved' });
        }
        this.setState({ isChanged: false, isSubmitting: false });
      }
    });
  }

  async handleImageUpload(blob) {
    const { id, profile_url } = this.props.current_user.data;
    try {
      const request = await axios.put(
        '/api/profile_pic',
        { id, blob, profile_url },
        authorizeRequest()
      );
      await this.props.changeUserProfileUrl(request.data);
      return notification.success({
        message: 'Profile picture has been uploaded',
      });
    } catch (err) {
      return notification.error({
        message: 'Profile picture could not be uploaded',
      });
    }
  }

  async handleImageDelete() {
    const { id, profile_url } = this.props.current_user.data;
    await axios.delete('/api/profile_pic', {
      headers: { Authorization: `Bearer ${fetchToken()}` },
      data: { id, profile_url },
    });
    await this.props.deleteUserProfileUrl();
    return notification.success({
      message: 'Profile picture has been removed',
    });
  }

  handleInputChange() {
    this.setState({ isChanged: true });
  }

  handleMouseEnter() {
    this.setState({ isHovering: true });
  }

  handleMouseLeave() {
    this.setState({ isHovering: false });
  }

  handleProfileModalOpen() {
    this.setState({ isAvatarEditorModalVisible: true });
  }

  handleProfileModalClose() {
    this.setState({ isAvatarEditorModalVisible: false });
  }

  handleDeleteModalOpen() {
    this.setState({ isDeleteModalOpen: true });
  }

  handldeDeleteModalClose() {
    this.setState({ isDeleteModalOpen: false });
  }

  handlePasswordChange({ target }) {
    this.setState({ password: target.value });
  }

  handleRepeatPasswordChange({ target }) {
    this.setState({ repeatPassword: target.value });
  }

  async handleDeleteModalOk() {
    const { password, repeatPassword } = this.state;
    const { id } = this.props.current_user.data;

    if (!password || !repeatPassword) {
      return notification.error({
        message: 'Password fields cannot be empty',
        description: 'Please check your password and try again',
      });
    } else if (password !== repeatPassword) {
      return notification.error({
        message: 'Your password does not match',
        description: 'Please check your password and try again',
      });
    } else {
      const request = await axios.delete('/api/profile', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id, password },
      });

      if (request.data.error) {
        return notification.error({
          message: request.data.message,
          description: 'Please check your password and try again',
        });
      } else {
        await axios.get('/api/logout');
        localStorage.setItem('token', '');
        window.location.href = '/';
      }
    }
  }

  handleProfileModalOk(blob) {
    this.handleImageUpload(blob);
    this.handleProfileModalClose();
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    const {
      first_name,
      last_name,
      profile_url,
      email,
      title,
      telephone,
    } = this.props.current_user.data;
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
          <div
            className={`${
              this.state.isHovering ? styles.Dimmer : styles.Hidden
            }`}
            onMouseEnter={this.handleMouseEnter}
            onMouseLeave={this.handleMouseLeave}
          >
            <div className={styles.UploadButtonContainer}>
              <Button
                icon='camera'
                shape='circle'
                type='primary'
                onClick={this.handleProfileModalOpen}
              />
              {profile_url && this.state.isHovering && (
                <Popconfirm
                  placement='right'
                  title='Are you sure you want to remove your profile picture?'
                  onConfirm={this.handleImageDelete}
                  okText='Yes'
                  cancelText='No'
                >
                  <Button icon='delete' shape='circle' type='danger' />
                </Popconfirm>
              )}
            </div>
          </div>
        </div>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Email'>
            <Input className={styles.Input} disabled value={email} />
          </Form.Item>
          <Form.Item required label='First Name'>
            {getFieldDecorator('first_name', {
              rules: [{ required: true, message: 'First name is required' }],
              initialValue: first_name,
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
              initialValue: last_name,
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
              initialValue: title,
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
              initialValue: telephone,
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
                onChange={this.handleInputChange}
              />
            )}
          </Form.Item>
          <Button
            disabled={
              !isFieldsTouched() || !this.state['isChanged' || 'isSubmitting']
            }
            htmlType='submit'
            icon='save'
            type='primary'
          >
            Save
          </Button>
          <Button
            className={styles.DeleteBtn}
            icon='delete'
            type='danger'
            onClick={this.handleDeleteModalOpen}
          >
            Delete My Account
          </Button>
        </Form>
        <AvatarEditorModal
          onCancel={this.handleProfileModalClose}
          onOk={this.handleProfileModalOk}
          visible={this.state.isAvatarEditorModalVisible}
        />
        <Modal
          destroyOnClose
          closable={false}
          cancelText='No'
          cancelButtonProps={deleteCancelButtonProps}
          onCancel={this.handldeDeleteModalClose}
          okText='Yes'
          okButtonProps={deleteOkButtonProps}
          onOk={this.handleDeleteModalOk}
          title='Delete Account'
          visible={this.state.isDeleteModalOpen}
        >
          <h3>Are you sure you want to delete your account?</h3>
          <p className={styles.WarningText}>
            This is a one-way action and is irreversible
          </p>
          <Form.Item label='Password' required>
            <Input
              autoComplete='off'
              className={styles.Input}
              onChange={this.handlePasswordChange}
              type='password'
            />
          </Form.Item>
          <Form.Item label='Repeat Password' required>
            <Input
              autoComplete='off'
              className={styles.Input}
              onChange={this.handleRepeatPasswordChange}
              type='password'
            />
          </Form.Item>
        </Modal>
      </div>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user,
  };
}

export default withAuth(
  connect(mapStateToProps, {
    changeUserProfileUrl,
    deleteUserProfileUrl,
    fetchCurrentUserData,
  })(Form.create({ name: 'profile-edit' })(Profile))
);
