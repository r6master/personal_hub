import React, { Component } from 'react';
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

export default Users;