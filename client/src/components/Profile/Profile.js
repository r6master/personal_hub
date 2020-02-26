import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Avatar, Button, Upload, message } from 'antd';
import { fetchCurrentUserData } from '../../actions';
import styles from './Profile.module.css';

const TOKEN = localStorage.getItem('token');
const AUTHENTICATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

function getBase64(img, callback) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

function beforeUpload(file) {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt2M = file.size < 2000000;

  if (!isJpgOrPng) {
    message.error('You can only upload PNG/JPG/JPEG file');
  }

  if (!isLt2M) {
    message.error('Image size must be smaller than 2MB');
  }

  return isJpgOrPng && isLt2M;
}

class Profile extends Component {
  state = {
    isUploading: false
  }

  renderUserInfo() {
    const { data } = this.props.current_user;

    if (data) {
      return (
        <div>
          <p>Email: {data.email}</p>
          <p>ID: {data.id}</p>
          <p>Company: {data.company_name || 'N/A'}</p>
          <p>Role: {data.role || 'N/A'}</p>
          <Button
            block
            icon='logout'
            type='danger'
            onClick={async () => {
              await axios.get('/api/logout');
              localStorage.removeItem('token');
              window.location.href = '/';
            }}
          >
            Logout
          </Button>
        </div>
      );
    }

    return null;
  }


  handleUploadChange = info => {
    if (info.file.status === 'uploading') {
      this.setState({ isUploading: true });
    }

    if (info.file.status === 'done') {
      getBase64(info.file.originFileObj, async imageUrl => {
        await axios.post('/api/profile_pic', { id: this.props.current_user.data.id, imageType: info.file.type, imageUrl }, AUTHENTICATION);
        this.setState({ isUploading: false });
        this.props.fetchCurrentUserData();
      });
    }
  };

  render() {
    const { data } = this.props.current_user;
    const { isUploading } = this.state;

    return (
      <div className={styles.UserInfoContainer}>
        <div className={styles.AvatarContainer}>
          <Avatar
            className={styles.UserAvatar}
            icon='user'
            size={200}
            src={data.profile_pic}
          />
          <Upload
            action='https://www.mocky.io/v2/5e43befc31000024413b0133'
            beforeUpload={beforeUpload}
            className={styles.UploadButton}
            name='profile-pic'
            onChange={this.handleUploadChange}
            showUploadList={false}
          >
            <Button
              disabled={isUploading ? true : false}
              icon={isUploading ? 'loading' : 'camera'}
              size='large'
              shape='circle'
            />
          </Upload>
          <h3>{data.first_name} {data.last_name}</h3>
        </div>
        {this.renderUserInfo()}
      </div>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData })(Profile);