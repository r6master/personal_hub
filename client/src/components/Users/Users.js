import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Typography, Table, Button, Select, message, Modal } from 'antd';
import { fetchUsersList, fetchCompanyList, fetchUsersListWithoutCompany } from '../../actions';
import styles from './Users.module.css';

const { Title } = Typography;
const { Option } = Select;

class Users extends Component {
  state = {
    is_visible: false
  };

  componentDidMount() {
    this.props.fetchUsersList();
    this.props.fetchUsersListWithoutCompany();
    this.props.fetchCompanyList();
  }

  renderUsersModal() {
    const { data, is_fetching } = this.props.users_without_company;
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
        title: '',
        key: 'action',
        render: ({ id, company_id, first_name }) => (
          <Button
            type='danger'
            onClick={async () => {
              const token = localStorage.getItem('token');
              try {
                await axios.put('/api/users', { company_id: this.props.current_user.data.company_id, user_id: id }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchUsersList();
                await this.props.fetchUsersListWithoutCompany();
                message.success(`Successfully assigned ${first_name} to company ID: ${this.props.current_user.data.company_id}`);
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

    if (data) {
      return (
        <Modal
          title='Assign User'
          visible={this.state.is_visible}
          onCancel={() => this.setState({ is_visible: false })}
          footer={
            <Button onClick={() => this.setState({ is_visible: false })}>
              Close
            </Button>
          }
        >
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

    return null;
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
                await this.props.fetchUsersListWithoutCompany();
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

function mapStateToProps({ users, current_user, company_list, users_without_company }) {
  return {
    users,
    users_without_company,
    current_user,
    company_list
  };
};

export default connect(mapStateToProps, { fetchUsersList, fetchCompanyList, fetchUsersListWithoutCompany })(Users);