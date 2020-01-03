import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal, Select } from 'antd';

const { Option } = Select;

const TOKEN = localStorage.getItem('token');

class AddUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addUserModalVisible: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        try {
          await axios.put('/api/user', { company_id: this.props.companyId, user_id: value.user_id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
          await this.setState({ addUserModalVisible: false });
          this.props.onSuccess();
          message.success('User has been added to the company');
        } catch (err) {
          console.error(err);
          await this.setState({ addUserModalVisible: false });
          message.error('Unexpected error. User info could not be updated');
        }
      }
    });
  }

  renderUserInputField(getFieldDecorator) {
    return (
      <Form.Item label='Email'>
        {getFieldDecorator('user_id', {
          rules: [{ required: true, message: 'Please enter email!' }]
        })(
          <Select
            showSearch
            showArrow={false}
            notFoundContent={null}
            style={{ width: '15em' }}
            loading={this.props.users.is_fetching}
          >
            {this.props.users.data.filter(({ company_id }) => company_id === null).map(({ id, email }) => <Option key={id}>{email}</Option>)}
          </Select>
        )}
      </Form.Item>
    );
  }

  renderAddUserBtn() {
    return (
      <Button
        type='primary'
        onClick={() => this.setState({ addUserModalVisible: true })}
      >
        Add User
      </Button>
    );
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <>
        {this.renderAddUserBtn()}
        <Modal
          destroyOnClose
          title='Add User'
          footer={null}
          visible={this.state.addUserModalVisible}
          onCancel={() => this.setState({ addUserModalVisible: false })}
          onOk={() => this.setState({ addUserModalVisible: false })}
        >
          <Form onSubmit={this.handleFormSubmit}>
            {this.renderUserInputField(getFieldDecorator)}
            <Form.Item>
              <Button
                type='primary'
                htmlType='submit'
                style={{ marginRight: '0.5rem' }}
              >
                Add
              </Button>
              <Button onClick={() => this.setState({ addUserModalVisible: false })}>
                Cancel
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </>
    );
  }
}

function mapStateToProps({ company_list, current_user, users }) {
  return {
    company_list,
    current_user,
    users
  };
};

export default connect(mapStateToProps)(Form.create({ name: 'add-user' })(AddUserModal));