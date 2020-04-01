import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Avatar, Button, Icon, Upload, Progress, Popconfirm, Tooltip } from 'antd';
import { beforeUpload } from '../../utils/checkImageFile';
import { getBase64Sync } from '../../utils/getBase64';
import { fetchCurrentUserData } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Profile.module.css';

class Profile extends Component {
  state = {
    isUploading: false,
    uploadProgress: 0
  }

  handleUploadChange = info => {
    const { data: { id, profile_pic } } = this.props.current_user;

    if (info.file.status === 'uploading') {
      this.setState({
        isUploading: true,
        uploadProgress: info.file.percent
      });
    }

    if (info.file.status === 'done') {
      getBase64Sync(info.file.originFileObj, async imageUrl => {
        await axios.post('/api/profile_pic', { id, imageUrl, profile_pic, imageType: info.file.type }, authorizeRequest());
        this.setState({
          isUploading: false,
          uploadProgress: 0
        });
        this.props.fetchCurrentUserData();
      });
    }
  };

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
              action='https://www.mocky.io/v2/5e43befc31000024413b0133'
              beforeUpload={beforeUpload}
              name='profile-pic'
              onChange={this.handleUploadChange}
              showUploadList={false}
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