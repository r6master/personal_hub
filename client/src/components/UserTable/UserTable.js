import React, { Component } from 'react';
import { Icon, Table } from 'antd';

class UserTable extends Component {
  render() {
    return (
      <Table
        columns={this.props.columns}
        dataSource={this.props.data}
        loading={{
          indicator: <Icon type='loading' />,
          spinning: this.props.isFetching
        }}
        rowKey={({ id }) => id}
      />
    );
  }
}

export default UserTable;