import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Typography, Table, Button, Select, message, Modal } from 'antd';
import { fetchUsersList, fetchCompanyList, resetUserData } from '../../actions';
import UserSearchForm from '../UserSearchForm/UserSearchForm';
import styles from './Users.module.css';

const { Title } = Typography;
const { Option } = Select;

class Users extends Component {
  state = {
    is_visible: false
  };

  componentDidMount() {
    this.props.fetchUsersList();
    this.props.fetchCompanyList();
  }

  renderUsersModal() {
    const { data, is_fetching } = this.props.user;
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
        title: 'Role',
        dataIndex: 'role',
        key: 'role'
      },
      {
        title: 'Company ID',
        dataIndex: 'company_id',
        key: 'company_id'
      },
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
                await axios.post('/api/user', { company_id, user_id: id, role: 'VIEWER' }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchUsersList();
                this.setState({ is_visible: false });
                message.success(`Successfully assigned ${first_name} to Company ID: ${company_id}`);
              } catch (err) {
                message.error(err.response.data);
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
        {data.length > 0 ? (
          <Table
            loading={is_fetching}
            rowKey={record => record.id}
            columns={columns}
            dataSource={data}
            pagination={false}
          />
        ) : null}
      </Modal>
    );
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
        title: 'Role',
        key: 'role',
        render: ({ id, role, company_id, first_name }) => (
          <Select defaultValue={role} onChange={async role => {
            const token = localStorage.getItem('token');
            try {
              await axios.put('/api/users', { role, company_id, user_id: id }, { headers: { Authorization: `Bearer ${token}` } });
              message.success(`Updated ${first_name}'s role to ${role}`);
            } catch (err) {
              message.error(err.response.data);
            }
          }}>
            <Option value='VIEWER'>VIEWER</Option>
            <Option value='CREATOR'>CREATOR</Option>
            <Option value='MANAGER'>MANAGER</Option>
            {this.props.current_user.data.role === 'ADMIN' ? <Option value='ADMIN'>ADMIN</Option> : null}
          </Select>
        )
      },
      {
        title: 'Company ID',
        key: 'company_id',
        render: ({ id, company_id, first_name }) => (
          <Select defaultValue={company_id} disabled={this.props.current_user.data.role !== 'ADMIN'} onChange={async company_id => {
            const token = localStorage.getItem('token');
            try {
              await axios.put('/api/users', { company_id, user_id: id }, { headers: { Authorization: `Bearer ${token}` } });
              message.success(`Updated ${first_name}'s company ID to ${company_id}`);
            } catch (err) {
              message.error(err.response.data);
            }
          }}>
            {this.props.company_list.data.map(({ id }) => <Option key={id} value={id}>{id}</Option>)}
          </Select>
        )
      },
      {
        title: '',
        key: 'action',
        render: ({ id, first_name }) => (
          <Button
            type='danger'
            onClick={async () => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { company_id: null, user_id: id }, { headers: { Authorization: `Bearer ${token}` } });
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
          pagination={false}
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
        {this.renderUsersModal()}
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