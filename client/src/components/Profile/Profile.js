import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Avatar, Button, Upload } from 'antd';
import styles from './Profile.module.css';

class Profile extends Component {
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

  render() {
    const { data } = this.props.current_user;

    return (
      <div className={styles.UserInfoContainer}>
        <div className={styles.AvatarContainer}>
          <Avatar
            className={styles.UserAvatar}
            icon='user'
            size={200}
            src={data.profile_pic}
          />
          <Upload className={styles.UploadButton}>
            <Button
              icon='camera'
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

export default connect(mapStateToProps)(Profile);