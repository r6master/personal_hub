import React, { Component } from 'react';
import { connect } from 'react-redux';
import AvatarEditor from 'react-avatar-edit';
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
import {
  changeUserProfileUrl,
  deleteUserProfileUrl,
  fetchCurrentUserData,
} from '../../actions';
import styles from './Profile.module.css';

const cancelButtonProps = { icon: 'close', type: 'danger' };
const okButtonProps = { icon: 'save' };
const hiddenOkButtonProps = { style: { display: 'none' } };
const borderStyle = { border: '0.15rem dashed #1890ff', textAlign: 'center' };

class Profile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isChanged: false,
      isHovering: false,
      isSubmitting: false,
      isCropModalOpen: false,
      preview: null,
      src: null,
    };
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onImageUpload = this.onImageUpload.bind(this);
    this.onImageDelete = this.onImageDelete.bind(this);
    this.onInputChange = this.onInputChange.bind(this);
    this.onMouseEnter = this.onMouseEnter.bind(this);
    this.onMouseLeave = this.onMouseLeave.bind(this);
    this.onBeforeFileLoad = this.onBeforeFileLoad.bind(this);
    this.onCrop = this.onCrop.bind(this);
    this.onEditorClose = this.onEditorClose.bind(this);
    this.onModalOpen = this.onModalOpen.bind(this);
    this.onModalClose = this.onModalClose.bind(this);
    this.onModalOk = this.onModalOk.bind(this);
  }

  onFormSubmit(e) {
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

  async onImageUpload(blob) {
    const { id, profile_url } = this.props.current_user.data;
    const request = await axios.put(
      '/api/profile_pic',
      { id, blob, profile_url },
      authorizeRequest()
    );
    await this.props.changeUserProfileUrl(request.data);
    return notification.success({
      message: 'Profile picture has been uploaded',
    });
  }

  async onImageDelete() {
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

  onInputChange() {
    this.setState({ isChanged: true });
  }

  onMouseEnter() {
    this.setState({ isHovering: true });
  }

  onMouseLeave() {
    this.setState({ isHovering: false });
  }

  onModalOpen() {
    this.setState({ isCropModalOpen: true });
  }

  onModalClose() {
    this.setState({ isCropModalOpen: false, preview: null, src: null });
  }

  onEditorClose() {
    this.setState({ preview: null });
  }

  onCrop(preview) {
    this.setState({ preview });
  }

  onModalOk() {
    this.onImageUpload(this.state.preview);
    this.onModalClose();
  }

  onBeforeFileLoad(e) {
    const fileSizeInMb = e.target.files[0].size / 1024 / 1024;
    if (fileSizeInMb > 2) {
      notification.error({
        message: 'Image cannot be selected',
        description: 'Image size must be smaller than 2MB',
      });
      e.target.value = '';
    }
  }

  renderPreview() {
    return (
      <React.Fragment>
        <h3>Preview:</h3>
        <img src={this.state.preview} alt='Preview' width={200} height={200} />
      </React.Fragment>
    );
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
            onMouseEnter={this.onMouseEnter}
            onMouseLeave={this.onMouseLeave}
            size={200}
            src={`/${profile_url}`}
          />
          <div
            className={`${
              this.state.isHovering ? styles.Dimmer : styles.Hidden
            }`}
            onMouseEnter={this.onMouseEnter}
            onMouseLeave={this.onMouseLeave}
          >
            <div className={styles.UploadButtonContainer}>
              <Button
                icon='camera'
                shape='circle'
                type='primary'
                onClick={this.onModalOpen}
              />
              {profile_url && this.state.isHovering && (
                <Popconfirm
                  placement='right'
                  title='Are you sure you want to remove your profile picture?'
                  onConfirm={this.onImageDelete}
                  okText='Yes'
                  cancelText='No'
                >
                  <Button icon='delete' shape='circle' type='danger' />
                </Popconfirm>
              )}
            </div>
          </div>
        </div>
        <Form onSubmit={this.onFormSubmit}>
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
                onChange={this.onInputChange}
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
                onChange={this.onInputChange}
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
                onChange={this.onInputChange}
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
                onChange={this.onInputChange}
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
        </Form>
        <Modal
          centered
          destroyOnClose
          closable={false}
          cancelText={this.state.preview ? 'Cancel' : 'Close'}
          cancelButtonProps={cancelButtonProps}
          onCancel={this.onModalClose}
          okText='Upload'
          onOk={this.onModalOk}
          okButtonProps={
            this.state.preview ? okButtonProps : hiddenOkButtonProps
          }
          title='Upload Profile Picture'
          visible={this.state.isCropModalOpen}
        >
          <AvatarEditor
            borderStyle={borderStyle}
            width={460}
            height={300}
            imageWidth={460}
            label='Choose an image'
            onCrop={this.onCrop}
            onClose={this.onEditorClose}
            onBeforeFileLoad={this.onBeforeFileLoad}
            src={this.state.src}
          />
          {this.state.preview && this.renderPreview()}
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

export default connect(mapStateToProps, {
  changeUserProfileUrl,
  deleteUserProfileUrl,
  fetchCurrentUserData,
})(Form.create({ name: 'profile-edit' })(Profile));
