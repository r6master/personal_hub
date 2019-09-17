import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button, Typography } from 'antd';
import InvitationTable from '../InvitationTable/InvitationTable';
import { userLogout, fetchCurrentUserData } from '../../actions/index';
import styles from './Profile.module.css';

const { Title } = Typography;

class Profile extends Component {
  renderUserInfo() {
    const { data } = this.props.current_user;

    // Render user info if user is authenticated
    if (data) {
      return (
        <div className={styles.InfoContainer}>
          <Title level={4}>User ID: {data.id}</Title>
          <Title level={4}>Email: {data.email}</Title>
          <Title level={4}>First Name: {data.first_name}</Title>
          <Title level={4}>Last Name: {data.last_name}</Title>
          <Title level={4}>Role: {data.role}</Title>
          <Title level={4}>Company: {data.company_name || 'N/A'}</Title>
          <Button
            block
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

  renderReloadButton() {
    const { data: { role } } = this.props.current_user;

    if (role === 'ADMIN' || role === 'MANAGER') {
      return null;
    }

    return (
      <div className={styles.ReloadContainer}>
        <Title level={3}>Pending Invitations</Title>
        <Button
          type='primary'
          icon='reload'
          shape='circle'
          className={styles.ReloadButton}
          onClick={() => this.props.fetchCurrentUserData()}
        />
      </div>
    );
  }

  render() {
    return (
      <div>
        <Title level={3}>My Profile</Title>
        <div className={styles.UserInfoContainer}>
          <Avatar
            size={300}
            shape='square'
            icon='user'
            className={styles.UserAvatar}
          />
          {this.renderUserInfo()}
        </div>
        {this.renderReloadButton()}
        <InvitationTable />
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