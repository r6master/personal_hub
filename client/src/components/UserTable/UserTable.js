import React, { Component } from 'react';
import { Icon, Table } from 'antd';

class UserTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.onRowSelect = this.onRowSelect.bind(this);
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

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