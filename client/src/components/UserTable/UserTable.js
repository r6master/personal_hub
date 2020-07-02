import React, { Component } from 'react';
import { Button, Icon, Table, Popover } from 'antd';
import styles from './UserTable.module.css';

const columns = [
  {
    title: 'NAME',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'EMAIL',
    dataIndex: 'email',
    key: 'email',
  },
  {
    title: 'ROLE',
    dataIndex: 'role_name',
    key: 'role_name',
  },
  {
    title: '',
    key: 'action',
    render: (_text, data) => (
      <Popover
        content={(
          <div>
            <Button
              ghost
              className={styles.DeleteUserBtn}
              icon='delete'
              type='danger'
              onClick={() => console.log(data)}
            >
              Delete
            </Button>
            <Button
              icon='close-circle'
              type='danger'
              onClick={() => console.log(data)}
            >
              Suspend
            </Button>
          </div>
        )}
        placement='right'
        title={null}
        trigger='click'
      >
        <Icon
          className={styles.MoreIcon}
          type='more'
        />
      </Popover>
    ),
  },
];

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
        columns={columns}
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