import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Avatar, Button } from 'antd';
import styles from './Profile.module.css';

class Profile extends Component {
  renderUserInfo() {
    const { data } = this.props.current_user;

    if (data) {
      return (
        <div className={styles.InfoContainer}>
          <p>User ID: {data.id}</p>
          <p>Email: {data.email}</p>
          <p>First Name: {data.first_name}</p>
          <p>Last Name: {data.last_name}</p>
          <p>Company: {data.company_name || 'N/A'}</p>
          <p>Role: {data.role || 'N/A'}</p>
          <Button
            block
            className={styles.LogoutBtn}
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
    return (
      <div className={styles.UserInfoContainer}>
        <Avatar
          className={styles.UserAvatar}
          icon='user'
          size={200}
        />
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