import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Table, Button, message, Modal } from 'antd';
import { resetUserData } from '../../actions';
// import UserSearchForm from '../UserSearchForm/UserSearchForm';
import styles from './UsersModal.module.css';

class UsersModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false
    };
    this.renderSearchResultTable = this.renderSearchResultTable.bind(this);
    this.renderAssignUserBtn = this.renderAssignUserBtn.bind(this);
    this.renderAssignUsersModal = this.renderAssignUsersModal.bind(this);
  }

  componentWillUnmount() {
    this.props.resetUserData();
  }

  renderSearchResultTable() {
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
              const { data } = this.props.current_user;
              try {
                await axios.put('/api/user', { id, company_id: data.company_id, company_name: data.company_name, manager_id: data.id, manager_name: data.first_name }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.socket.emit('send invitation', { id, company_id: data.company_id, company_name: data.company_name, manager_id: data.id, manager_name: data.first_name });
                this.setState({ is_visible: false });
                message.success(`Invitation sent to ${first_name}`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            Invite
          </Button>
        )
      }
    ];

    return (
      <Table
        loading={is_fetching}
        rowKey={record => record.id}
        columns={COLUMNS}
        dataSource={data}
        pagination={false}
      />
    );
  }

  renderAssignUserBtn() {
    const { role, company_id } = this.props.current_user.data;

    if (role === 'ADMIN') {
      return null;
    }

    if (company_id === null) {
      return null;
    }

    return (
      <Button
        type='primary'
        className={styles.AssignUserBtn}
        onClick={() => this.setState({ is_visible: true })}
      >
        Invite User
      </Button>
    );
  }

  renderAssignUsersModal() {
    return (
      <Modal
        title='Assign User'
        className={styles.AssignUserModal}
        visible={this.state.is_visible}
        onCancel={() => {
          this.setState({ is_visible: false });
          this.props.resetUserData();
        }}
        onOk={() => {
          this.props.resetUserData();
        }}
        footer={null}
      >
        {/* <UserSearchForm /> */}
        {this.renderSearchResultTable()}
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

function mapStateToProps({ user, current_user, socket }) {
  return {
    user,
    current_user,
    socket
  };
};

export default connect(mapStateToProps, { resetUserData })(UsersModal);