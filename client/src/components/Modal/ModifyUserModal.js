import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal, Select } from 'antd';
import { fetchGroupLevelData } from '../../actions';

const { Option } = Select;

const TOKEN = localStorage.getItem('token');

class ModifyUserModal extends Component {
  constructor(props) {
    super(props);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        console.log(value)
        // try {
        //   await axios.put('/api/user', { ...value, company_id: this.props.companyId }, { headers: { Authorization: `Bearer ${TOKEN}` } });
        //   await this.setState({ addUserModalVisible: false });
        //   this.props.onSuccess();
        //   message.success('User has been added to the company');
        // } catch (err) {
        //   console.error(err);
        //   await this.setState({ addUserModalVisible: false });
        //   message.error('Unexpected error. User info could not be updated');
        // }
      }
    });
  }

  componentDidUpdate(prevProps) {
    if (prevProps.visible === false && this.props.visible === true) {
      this.props.fetchGroupLevelData(1, this.props.data.company_id);
      this.props.fetchGroupLevelData(2, this.props.data.g1_id);
      this.props.fetchGroupLevelData(3, this.props.data.g2_id);
      this.props.fetchGroupLevelData(4, this.props.data.g3_id);
    }
  }

  async handleGroupLevelDropdownSelect(level, id) {
    const { fetchGroupLevelData, form: { resetFields } } = this.props;

    if (level === 4) {
      return;
    }

    const data = await fetchGroupLevelData(level + 1, id);

    if (level === 1) {
      const level3Data = data.payload.data.length > 0 ? await fetchGroupLevelData(3, data.payload.data[0].id) : await fetchGroupLevelData(3, null);
      level3Data.payload.data.length > 0 ? await fetchGroupLevelData(4, level3Data.payload.data[0].id) : await fetchGroupLevelData(4, null);
    }

    if (level === 2) {
      data.payload.data.length > 0 ? await fetchGroupLevelData(4, data.payload.data[0].id) : await fetchGroupLevelData(4, null);
    }

    for (let i = level + 1; i <= 4; i++) {
      resetFields(`group_l${i}`);
    }
  }

  renderUserInputField(getFieldDecorator) {
    const { data } = this.props;

    if (data) {
      return (
        <Form.Item label='Email'>
          {getFieldDecorator('user_id', {
            initialValue: data.id
          })(
            <Select
              disabled
              showArrow={false}
              style={{ width: '15em' }}
            >
              <Option value={data.id}>{data.email}</Option>
            </Select>
          )}
        </Form.Item>
      );
    }

    return null;
  }

  renderRoleDropdown(getFieldDecorator) {
    const { current_user, data } = this.props;

    if (data) {
      return (
        <Form.Item label='Role'>
          {getFieldDecorator('role_id', {
            rules: [{ required: true, message: 'Please choose a role!' }],
            initialValue: data.role === 'VIEWER' ? 4 : data.role === 'CREATOR' ? 3 : data.role === 'MANAGER' ? 2 : 4
          })(
            <Select style={{ width: '15em' }}>
              {current_user.data.role === 'ADMIN' ? <Option value={2}>MANAGER</Option> : null}
              <Option value={3}>CREATOR</Option>
              <Option value={4}>VIEWER</Option>
            </Select>
          )}
        </Form.Item>
      );
    }

    return null;
  }

  renderGroupLevelDropdown(getFieldDecorator) {
    const { company_group, data, group_level } = this.props;

    if (data) {
      return company_group.data.map(({ name }, index) => {
        const levelData = group_level[`level_${index + 1}_data`].find(({ id }) => id === data[`g${index + 1}_id`]);

        return (
          <Form.Item
            key={index}
            label={`Group L${index + 1} - ${name}`}
          >
            {getFieldDecorator(`group_l${index + 1}`, {
              // initialValue: levelData ? levelData.id : group_level[`level_${index + 1}_data`].length > 0 ? group_level[`level_${index + 1}_data`][0].id : null
              initialValue: levelData ? levelData.id : null
            })(
              <Select
                notFoundContent={null}
                onSelect={value => this.handleGroupLevelDropdownSelect(index + 1, value)}
                style={{ width: '15em' }}
              >
                {group_level[`level_${index + 1}_data`].map(({ id, name }, index) => <Option key={index} value={id}>{name}</Option>)}
              </Select>
            )}
          </Form.Item>
        )
      });
    }

    return null;
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Modal
        destroyOnClose
        footer={null}
        title='Modify User'
        visible={this.props.visible}
        onCancel={this.props.onCancel}
        onOk={this.props.onOk}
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
              Save
              </Button>
            <Button onClick={this.props.onCancel}>
              Cancel
              </Button>
          </Form.Item>
        </Form>
      </Modal>
    );
  }
}

function mapStateToProps({ company_group, current_user, group_level }) {
  return {
    company_group,
    current_user,
    group_level
  };
};

export default connect(mapStateToProps, { fetchGroupLevelData })(Form.create({ name: 'modify-user' })(ModifyUserModal));