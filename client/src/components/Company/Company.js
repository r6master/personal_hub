import React, { Component } from 'react';
import { Typography } from 'antd';

const { Title } = Typography;

class Company extends Component {
  render() {
    return (
      <div>
        <Title level={3}>Company Management</Title>
      </div>
    );
  }
}

export default Company;