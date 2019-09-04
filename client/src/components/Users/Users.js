import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography, Table, Button, Select } from 'antd';
import { fetchUsersList } from '../../actions';
import styles from './Users.module.css';

const { Title } = Typography;
const { Option } = Select;

class Users extends Component {
  componentDidMount() {
    this.props.fetchUsersList();
  }

  renderUsersTable() {
    const { data, is_fetching } = this.props.users;
    const columns = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id'
      },
      {
        title: 'First Name',
        dataIndex: 'first_name',
        key: 'first_name'
      },
      {
        title: 'Last Name',
        dataIndex: 'last_name',
        key: 'last_name'
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email'
      },
      {
        title: 'Company ID',
        dataIndex: 'company_id',
        key: 'company_id'
      },
      {
        title: 'Role',
        key: 'role',
        render: ({ id, role, company_id }) => (
          <Select defaultValue={role} onChange={value => console.log(value, id, company_id)}>
            <Option value='VIEWER'>VIEWER</Option>
            <Option value='CREATOR'>CREATOR</Option>
            <Option value='MANAGER'>MANAGER</Option>
            {this.props.current_user.data.role === 'ADMIN' ? <Option value='ADMIN'>ADMIN</Option> : null}
          </Select>
        )
      },
      {
        title: '',
        key: 'action',
        render: ({ id }) => (
          <Button
            type='danger'
            onClick={() => console.log(id)}
          >
            Remove
          </Button>
        )
      }
    ];

    if (data) {
      return (
        <Table
          loading={is_fetching}
          rowKey={record => record.id}
          columns={columns}
          dataSource={data}
          pagination={false}
        />
      );
    }

    return null;
  }

  render() {
    return (
      <div>
        <Title level={3}>User Management</Title>
        <Button type='primary' className={styles.AssignUserBtn}>Assign User</Button>
        {this.renderUsersTable()}
      </div>
    );
  }
}

function mapStateToProps({ users, current_user }) {
  return {
    users,
    current_user
  };
};

export default connect(mapStateToProps, { fetchUsersList })(Users);