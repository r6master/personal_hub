import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Input, Modal, notification } from 'antd';
import { addUserToGroup } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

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

  handleInputChange(e) {
    this.setState({ email: e.target.value });
  }

  render() {
    return (
      <Modal
        destroyOnClose
        cancelText='No'
        footer={null}
        onCancel={this.props.onCancel}
        okText='Yes'
        title='Add User'
        visible={this.props.visible}
      >
        <div>
          <Input
            autoFocus
            className={styles.AddUserInput}
            placeholder='Enter an email'
            onChange={this.handleInputChange}
            value={this.state.email}
          />
          <Button
            icon='plus'
            loading={this.state.isSubmitting}
            onClick={this.handleAddUser}
            type='primary'
          >
            Add
          </Button>
        </div>
      </Modal>
    );
  }
}

function mapStateToProps({ company_roles, group_level }) {
  return {
    company_roles,
    group_level,
  };
}

export default connect(mapStateToProps, { addUserToGroup })(AssignUserModal);
