import React, { Component } from 'react';
import { Typography } from 'antd';

const { Title } = Typography;

class Group extends Component {
  render() {
    return (
      <div>
        <Title level={3}>Group Management</Title>
      </div>
    );
  }
}

export default Group;