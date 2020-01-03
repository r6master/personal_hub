import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal, Select } from 'antd';
import { fetchGroupLevelData } from '../../actions';

const { Option } = Select;

const TOKEN = localStorage.getItem('token');

class AddUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addUserModalVisible: false,
      // selectedLevel1ItemIndex: [],
      // selectedLevel2ItemIndex: [],
      // selectedLevel3ItemIndex: [],
      // selectedLevel4ItemIndex: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        try {
          console.log(value)
          // await axios.put('/api/user', { ...value, company_id: this.props.companyId }, { headers: { Authorization: `Bearer ${TOKEN}` } });
          // await this.setState({ addUserModalVisible: false });
          // this.props.onSuccess();
          // message.success('User has been added to the company');
        } catch (err) {
          console.error(err);
          await this.setState({ addUserModalVisible: false });
          message.error('Unexpected error. User info could not be updated');
        }
      }
    });
  }

  async handleGroupLevelDropdownSelect(level, id, key) {
    // const index = parseInt(key);

    if (level === 4) {
      return;
      // return this.setState({ selectedLevel4ItemIndex: index });
    }

    const data = await this.props.fetchGroupLevelData(level + 1, id);

    if (level === 1) {
      const level3Data = data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(3, data.payload.data[0].id) : await this.props.fetchGroupLevelData(3, null);
      level3Data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, level3Data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
      // this.setState({
      //   selectedLevel1ItemIndex: index,
      //   selectedLevel2ItemIndex: [],
      //   selectedLevel3ItemIndex: [],
      //   selectedLevel4ItemIndex: []
      // });
    }

    if (level === 2) {
      data.payload.data.length > 0 ? await this.props.fetchGroupLevelData(4, data.payload.data[0].id) : await this.props.fetchGroupLevelData(4, null);
      // this.setState({
      //   selectedLevel2ItemIndex: index,
      //   selectedLevel3ItemIndex: [],
      //   selectedLevel4ItemIndex: []
      // });
    }

    // if (level === 3) {
    //   this.setState({
    //     selectedLevel3ItemIndex: index,
    //     selectedLevel4ItemIndex: []
    //   });
    // }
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

  renderRoleDropdown(getFieldDecorator) {
    return (
      <Form.Item label='Role'>
        {getFieldDecorator('role_id', {
          rules: [{ required: true, message: 'Please choose a role!' }],
          initialValue: 4
        })(
          <Select
            showSearch
            notFoundContent={null}
            style={{ width: '15em' }}
          >
            <Option value={3}>CREATOR</Option>
            <Option value={4}>VIEWER</Option>
          </Select>
        )}
      </Form.Item>
    );
  }

  renderGroupLevelDropdown(getFieldDecorator) {
    return this.props.company_group.data.map(({ name }, index) => {
      return (
        <Form.Item
          key={index}
          label={`Group L${index + 1} - ${name}`}
        >
          {getFieldDecorator(`group_l${index + 1}`, {
            initialValue: this.props.group_level[`level_${index + 1}_data`].length > 0 ? this.props.group_level[`level_${index + 1}_data`][0].id : null
          })(
            <Select
              notFoundContent={null}
              style={{ width: '15em' }}
              onSelect={(value, { key }) => this.handleGroupLevelDropdownSelect(index + 1, value, key)}
            >
              {this.props.group_level[`level_${index + 1}_data`].map(({ id, name }, index) => <Option value={id} key={index}>{name}</Option>)}
            </Select>
          )}
        </Form.Item>
      );
    });
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <>
        <Button
          type='primary'
          onClick={() => this.setState({ addUserModalVisible: true })}
        >
          Add User
        </Button>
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
            {this.renderRoleDropdown(getFieldDecorator)}
            {this.renderGroupLevelDropdown(getFieldDecorator)}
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

function mapStateToProps({ company_group, company_list, current_user, group_level, users }) {
  return {
    company_group,
    company_list,
    current_user,
    group_level,
    users
  };
};

export default connect(mapStateToProps, { fetchGroupLevelData })(Form.create({ name: 'add-user' })(AddUserModal));