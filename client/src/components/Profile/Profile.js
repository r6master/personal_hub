import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button, Typography } from 'antd';
import InvitationTable from '../InvitationTable/InvitationTable';
import { fetchCompanyList, userLogout } from '../../actions/index';
import styles from './Profile.module.css';

const { Title } = Typography;

class Profile extends Component {
  componentDidMount() {
    this.props.fetchCompanyList();
  }

  renderUserInfo() {
    const { data } = this.props.current_user;
    const company_data = this.props.company_list.data.find(({ id }) => id === data.company_id);

    // Render user info if user is authenticated
    if (data) {
      return (
        <div className={styles.InfoContainer}>
          <Title level={4}>User ID: {data.id}</Title>
          <Title level={4}>Email: {data.email}</Title>
          <Title level={4}>First Name: {data.first_name}</Title>
          <Title level={4}>Last Name: {data.last_name}</Title>
          <Title level={4}>Role: {data.role}</Title>
          <Title level={4}>Company: {company_data ? company_data.name : 'N/A'}</Title>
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
    console.log(this.props.current_user.data);
    return (
      <div>
        <Title level={3}>Profile</Title>
        <div className={styles.UserInfoContainer}>
          <Avatar
            size={300}
            shape='square'
            icon='user'
            className={styles.UserAvatar}
          />
          {this.renderUserInfo()}
        </div>
        <InvitationTable company_data={this.props.company_list.data} />
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_list }) {
  return {
    current_user,
    company_list
  };
};

export default connect(mapStateToProps, { userLogout, fetchCompanyList })(Profile);