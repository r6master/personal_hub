import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Avatar, Button, Icon, Upload, Progress, Popconfirm, Tooltip } from 'antd';
import { fetchCurrentUserData } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Profile.module.css';

class Profile extends Component {
  state = {
    isUploading: false,
    uploadProgress: 0
  }

  async handleDelete(id, profile_pic) {
    await axios.put('/api/profile_pic', { id, profile_pic }, authorizeRequest());
    this.props.fetchCurrentUserData();
  }

  renderCrown(data) {
    const { role } = data;
    const iconType = () => {
      if (role === 'ADMIN' || role === 'MANAGER') {
        return 'crown';
      } else if (role === 'CREATOR') {
        return 'tool';
      } else if (role === 'VIEWER') {
        return 'eye';
      } else {
        return 'eye-invisible';
      }
    };

    return (
      <Tooltip title={role || 'No assigned role'} placement='left'>
        <Icon
          className={styles.RoleIcon}
          type={iconType()}
          theme='twoTone'
          twoToneColor={role === 'ADMIN' ? '#b29700' : '#3f51b5'}
        />
      </Tooltip>
    );
  }

  renderDeleteButton(data) {
    if (!data.profile_pic) {
      return null;
    }

    return (
      <Popconfirm
        align={{ offset: [0, -1] }}
        icon={<Icon type='question-circle' />}
        title='Remove profile photo?'
        placement='bottomLeft'
        cancelText='No'
        okText='Yes'
        onConfirm={() => this.handleDelete(data.id, data.profile_pic)}
      >
        <Button
          ghost
          icon='delete'
          size='large'
          shape='circle'
          type='danger'
        />
      </Popconfirm>
    );
  }

  renderUserInfo(data) {
    if (data) {
      return (
        <>
          <h3>{this.renderCrown(data)} {data.first_name} {data.last_name}</h3>
          <p>{data.email}</p>
          <p>Company: {data.company_name || 'N/A'}</p>
          <p>Role: {data.role || 'N/A'}</p>
        </>
      );
    }

    return null;
  }

  render() {
    const { data } = this.props.current_user;
    const { isUploading, uploadProgress } = this.state;

    return (
      <div className={styles.UserInfoContainer}>
        <div className={styles.AvatarContainer}>
          <Avatar
            className={styles.UserAvatar}
            icon='user'
            size={200}
            src={`/profile/${data.profile_pic}`}
          />
          <div className={styles.UploadButtonContainer}>
            <Upload
              action='/api/profile_pic'
              name='profile_pic'
              showUploadList={false}
              customRequest={async ({ onError, onSuccess, file }) => {
                const { data: { id, profile_pic } } = this.props.current_user;
                const formData = new FormData();
                const jsonData = { id, profile_pic };

                formData.append('profile_pic', file);
                formData.append('data', JSON.stringify(jsonData));

                try {
                  await axios.post('/api/profile_pic', formData, authorizeRequest());
                  this.props.fetchCurrentUserData();
                  return onSuccess();
                } catch (err) {
                  return onError(err);
                }
              }}
            >
              <Button
                className={styles.UploadButton}
                disabled={isUploading ? true : false}
                icon={isUploading ? 'loading' : 'camera'}
                size='large'
                shape='circle'
                type='primary'
              />
            </Upload>
            {this.renderDeleteButton(data)}
          </div>
          <Progress
            className={`progress-circle ${styles.ProgressCircle}`}
            percent={uploadProgress}
            showInfo={false}
            size='small'
            status='active'
            strokeColor='#3f51b5'
            strokeWidth={1.5}
            type='circle'
          />
        </div>
        {this.renderUserInfo(data)}
        <Button
          ghost
          block
          icon='disconnect'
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
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData })(Profile);