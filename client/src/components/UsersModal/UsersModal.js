import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Table, Button, message, Modal } from 'antd';
import { fetchUsersList, resetUserData } from '../../actions';
import UserSearchForm from '../UserSearchForm/UserSearchForm';
import styles from './UsersModal.module.css';

class UsersModal extends Component {
  state = {
    visible: false
  };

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

  renderAssignUsersModal() {
    const { data, is_fetching } = this.props.user;
    const COLUMNS = [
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
                console.log(err);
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
          columns={COLUMNS}
          dataSource={data}
          pagination={false}
        />
      </Modal>
    );
  }

  render() {
    return (
      <>
        {this.renderAssignUserBtn()}
        {this.renderAssignUsersModal()}
      </>
    );
  }
}

function mapStateToProps({ user, current_user }) {
  return {
    user,
    current_user
  };
};

export default connect(mapStateToProps, { fetchUsersList, resetUserData })(UsersModal);