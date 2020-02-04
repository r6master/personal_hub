import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button } from 'antd';
import { userLogout, fetchCurrentUserData } from '../../actions/index';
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
            icon='logout'
            type='danger'
            onClick={() => this.props.userLogout(() => {
              window.location.href = '/'
            })}
            className={styles.LogoutBtn}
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
          size={200}
          icon='user'
          src='https://c7.uihere.com/icons/263/936/60/user-avatar-dad7b8c4dcef5018355540aed51e83ea.png'
          className={styles.UserAvatar}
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

export default connect(mapStateToProps, { userLogout, fetchCurrentUserData })(Profile);