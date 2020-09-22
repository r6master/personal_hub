import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Form, Input, Modal, Select, notification } from 'antd';
import { addUserToGroup } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

const { Option } = Select;

class AssignGuideUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isMultipleReport: false,
      isSubmitting: false,
      email: '',
    };
    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSelectChange = this.handleSelectChange.bind(this);
  }

  async handleSubmit() {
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
        is_multiple_report: this.state.isMultipleReport,
        creator_id: this.props.current_user.data.id,
      };
      console.log(formData);
      // const request = await axios.post(
      //   '/api/user_group_role',
      //   formData,
      //   authorizeRequest()
      // );
      // if (request.data.message) {
      //   this.setState({ isSubmitting: false });
      //   return notification.warning({ message: request.data.message });
      // }
      // this.props.addUserToGroup(request.data);
      // notification.success({
      //   message: 'User has been successfully added to the group',
      // });
    } catch (err) {
      notification.error({ message: 'User could not be added to the group' });
    }
    this.props.onClose();
    this.setState({ email: '', isSubmitting: false });
  }

  handleInputChange(e) {
    this.setState({ email: e.target.value });
  }

  handleSelectChange(value) {
    this.setState({ isMultipleReport: value });
  }

  render() {
    return (
      <Modal
        destroyOnClose
        onCancel={this.props.onClose}
        okText='Assign'
        okButtonProps={{
          icon: 'plus',
          loading: this.state.isSubmitting,
          type: 'primary',
        }}
        cancelText='Cancel'
        cancelButtonProps={{ icon: 'close' }}
        title='Assign User'
        visible={this.props.visible}
        onOk={this.handleSubmit}
      >
        <Form>
          <Form.Item label='Email'>
            <Input
              autoFocus
              className={styles.AddUserInput}
              placeholder='Enter an email'
              onChange={this.handleInputChange}
              value={this.state.email}
            />
          </Form.Item>
          <Form.Item label='Multiple Report?'>
            <Select
              className={styles.AddUserInput}
              defaultValue={false}
              onChange={this.handleSelectChange}
            >
              <Option value={true}>True</Option>
              <Option value={false}>False</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, assignable_guide }) {
  return {
    assignable_guide,
    current_user,
  };
}

export default connect(mapStateToProps, { addUserToGroup })(
  AssignGuideUserModal
);
