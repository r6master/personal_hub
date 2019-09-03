import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography } from 'antd';

const { Title } = Typography;

class Users extends Component {
  render() {
    return (
      <div>
        <Title level={3}>User Management</Title>
      </div>
    );
  }
}

function mapStateToProps({ users }) {

}

export default Users;