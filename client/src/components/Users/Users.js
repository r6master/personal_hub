import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography, Table, Button } from 'antd';
import { fetchUsersList } from '../../actions';
import styles from './Users.module.css';

const { Title } = Typography;

class Users extends Component {
  componentDidMount() {
    this.props.fetchUsersList();
  }

  renderUsersList() {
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
        dataIndex: 'role',
        key: 'role'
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
    console.log(this.props.users);
    return (
      <div>
        <Title level={3}>User Management</Title>
        <Button type='primary' className={styles.AssignUserBtn}>Assign User</Button>
        {this.renderUsersList()}
      </div>
    );
  }
}

function mapStateToProps({ users }) {
  return {
    users
  };
};

export default connect(mapStateToProps, { fetchUsersList })(Users);