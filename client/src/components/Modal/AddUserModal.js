import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal } from 'antd';

class AddUserModal extends Component {
  state = {
    visible: false
  }

  renderAddUserBtn() {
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
        onClick={() => this.setState({ is_visible: true })}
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
          visible={this.state.is_visible}
          onCancel={() => this.setState({ is_visible: false })}
          onOk={() => this.setState({ is_visible: false })}
        >
          <p>Add user here</p>
          <Button
            type='primary'
            htmlType='submit'
            style={{ marginRight: '0.5rem' }}
          >
            Add
          </Button>
          <Button onClick={() => this.setState({ is_visible: false })}>
            Cancel
          </Button>
        </Modal>
      </>
    );
  }
}

function mapStateToProps({ company_list, current_user }) {
  return {
    company_list,
    current_user
  };
};

export default connect(mapStateToProps)(Form.create({ name: 'add-user' })(AddUserModal));