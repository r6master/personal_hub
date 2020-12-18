import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Modal, Select, notification } from 'antd';
import { addUserToGroup, fetchUsersList } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

const { Option } = Select;

class AssignUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      email: '',
    };
    this.handleAddUser = this.handleAddUser.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (!prevProps.visible && this.props.visible) {
      if (this.props.current_user.data.is_system_admin) {
        this.props.fetchUsersList();
      }
      if (this.props.current_user.data.is_company_admin) {
        this.props.fetchUsersList(this.props.current_user.data.company_id);
      }
    }
  }

  async handleAddUser() {
    const isValidEmail = /\S+@\S+\.\S+/.test(this.state.email);
    this.setState({ isSubmitting: true });
    if (!this.state.email) {
      this.setState({ isSubmitting: false });
      return notification.warning({ message: 'Email cannot be empty' });
    }

    if (!isValidEmail) {
      this.setState({ isSubmitting: false });
      return notification.warning({
        message: 'Please enter a valid email address',
      });
    }

    try {
      const formData = {
        email: this.state.email,
        group_id: this.props.group_level.selected_group_level_item.id,
        role_id: this.props.company_roles.data.find(
          ({ is_default_role }) => is_default_role
        ).id,
      };
      const request = await axios.post(
        '/api/user_group_role',
        formData,
        authorizeRequest()
      );
      if (request.data.message) {
        this.setState({ isSubmitting: false });
        return notification.warning({ message: request.data.message });
      }
      this.props.addUserToGroup(request.data);
      notification.success({
        message: 'User has been successfully added to the group',
      });
    } catch (err) {
      notification.error({ message: 'User could not be added to the group' });
    }
    this.props.onCancel();
    this.setState({ email: '', isSubmitting: false });
  }

  handleInputChange(value) {
    this.setState({ email: value });
  }

  render() {
    return (
      <Modal
        destroyOnClose
        okText='Add'
        okButtonProps={{
          icon: 'plus',
          loading: this.state.isSubmitting,
          type: 'primary',
        }}
        cancelText='Cancel'
        cancelButtonProps={{ icon: 'close' }}
        title='Add User'
        visible={this.props.visible}
        onCancel={this.props.onCancel}
        onOk={this.handleAddUser}
      >
        <div>
          <Select
            showSearch
            autoFocus
            className={styles.AddUserInput}
            disabled={this.props.users.is_fetching}
            loading={this.props.users.is_fetching}
            placeholder={
              this.props.users.is_fetching
                ? 'Please wait while fetching users list...'
                : 'Enter an email'
            }
            onChange={this.handleInputChange}
          >
            {this.props.users.data.map(({ id, email }) => (
              <Option key={id} value={email}>
                {email}
              </Option>
            ))}
          </Select>
        </div>
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, company_roles, group_level, users }) {
  return {
    current_user,
    company_roles,
    group_level,
    users,
  };
}

export default connect(mapStateToProps, { addUserToGroup, fetchUsersList })(
  AssignUserModal
);
