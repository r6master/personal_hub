import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button, Typography } from 'antd';
import InvitationTable from '../InvitationTable/InvitationTable';
import { userLogout } from '../../actions/index';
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

export default connect(mapStateToProps, { userLogout })(Profile);