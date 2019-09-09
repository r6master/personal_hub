import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Typography, Table, Button, Select, message, Modal } from 'antd';
import { fetchUsersList, fetchCompanyList, resetUserData } from '../../actions';
import UserSearchForm from '../UserSearchForm/UserSearchForm';
import styles from './Users.module.css';

const { Title } = Typography;
const { Option } = Select;
const COLUMNS = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    defaultSortOrder: 'ascend',
    sorter: (a, b) => a.id - b.id
  },
  {
    title: 'First Name',
    dataIndex: 'first_name',
    key: 'first_name',
    defaultSortOrder: 'ascend',
    sorter: (a, b) => a.first_name > b.first_name ? 1 : -1
  },
  {
    title: 'Last Name',
    dataIndex: 'last_name',
    key: 'last_name',
    defaultSortOrder: 'ascend',
    sorter: (a, b) => a.last_name > b.last_name ? 1 : -1
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
    defaultSortOrder: 'ascend',
    sorter: (a, b) => a.email > b.email ? 1 : -1
  }
];

class Users extends Component {
  state = {
    is_visible: false
  };

  componentDidMount() {
    this.props.fetchUsersList();
    this.props.fetchCompanyList();
  }

  renderAssignUsersModal() {
    const { data, is_fetching } = this.props.user;
    const columns = [
      ...COLUMNS,
      {
        title: '',
        key: 'action',
        render: ({ id, first_name }) => (
          <Button
            type='primary'
            onClick={async () => {
              const token = localStorage.getItem('token');
              const { company_id } = this.props.current_user.data;
              try {
                await axios.put('/api/user', { company_id, id }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchUsersList();
                this.setState({ is_visible: false });
                message.success(`Successfully assigned ${first_name} to Company ID: ${company_id}`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            Assign
          </Button>
        )
      }
    ];

    return (
      <Modal
        title='Assign User'
        className={styles.AssignUserModal}
        visible={this.state.is_visible}
        onCancel={() => {
          this.setState({ is_visible: false });
          this.props.resetUserData();
        }}
        footer={null}
      >
        <UserSearchForm />
        <Table
          loading={is_fetching}
          rowKey={record => record.id}
          columns={columns}
          dataSource={data}
          pagination={false}
        />
      </Modal>
    );
  }

  renderUsersTable() {
    const { data, is_fetching } = this.props.users;
    const columns = [
      ...COLUMNS,
      {
        title: 'Role',
        key: 'role',
        render: ({ id, role, first_name }) => (
          <Select
            defaultValue={role}
            className={styles.RoleSelect}
            onChange={async value => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { role: value, id }, { headers: { Authorization: `Bearer ${token}` } });
                message.success(`Updated ${first_name}'s role to ${value}`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            <Option value='VIEWER'>VIEWER</Option>
            <Option value='CREATOR'>CREATOR</Option>
            <Option value='MANAGER'>MANAGER</Option>
            {this.props.current_user.data.role === 'ADMIN' ? <Option value='ADMIN'>ADMIN</Option> : null}
          </Select>
        )
      },
      {
        title: 'Company',
        key: 'company_id',
        render: ({ id, company_id, first_name }) => (
          <Select
            defaultValue={company_id}
            className={styles.CompanySelect}
            disabled={this.props.current_user.data.role !== 'ADMIN'}
            onChange={async value => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { company_id: value, id }, { headers: { Authorization: `Bearer ${token}` } });
                message.success(`Updated ${first_name}'s company ID to ${value}`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            {this.props.company_list.data.map(({ id, name }) => <Option key={id} value={id}>{name}</Option>)}
          </Select>
        )
      },
      {
        title: '',
        key: 'action',
        render: ({ id, user_id, first_name }) => (
          <Button
            type='danger'
            onClick={async () => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { company_id: null, user_id, id }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchUsersList();
                message.success(`Successfully removed ${first_name}'s company ID`);
              } catch (err) {
                message.error(err.response.data);
              }
            }}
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
          pagination={{ pageSize: 10 }}
        />
      );
    }

    return null;
  }

  renderAssignUserBtn() {
    const { role } = this.props.current_user.data;

    if (role === 'ADMIN') {
      return null;
    }

    return (
      <Button
        type='primary'
        className={styles.AssignUserBtn}
        onClick={() => this.setState({ is_visible: true })}
      >
        Assign User
      </Button>
    );
  }

  render() {
    return (
      <div>
        <Title level={3}>User Management</Title>
        {this.renderAssignUserBtn()}
        {this.renderUsersTable()}
        {this.renderAssignUsersModal()}
      </div>
    );
  }
}

function mapStateToProps({ user, users, current_user, company_list }) {
  return {
    user,
    users,
    current_user,
    company_list
  };
};

export default connect(mapStateToProps, { fetchUsersList, fetchCompanyList, resetUserData })(Users);