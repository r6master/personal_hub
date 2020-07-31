import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Icon, Input, Modal, Select, notification } from 'antd';
import { fetchGroupLevelData } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

const { Option } = Select;

class AddUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isSubmitting: false };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        const AVAILABLE_USERS = this.props.users.data.filter(({ company_id, role }) => company_id === null && role !== 'ADMIN');
        const matchingUser = AVAILABLE_USERS.find(({ email }) => email === value.email);

        if (matchingUser) {
          try {
            this.setState({ isSubmitting: true });
            await axios.put('/api/user/add', { ...value, company_id: this.props.companyId, user_id: matchingUser.id }, authorizeRequest());
            this.props.onOk('add');
            this.props.onSuccess();
            this.setState({ isSubmitting: false });
            notification.success({ message: 'User has been added to the company' });
          } catch (err) {
            this.props.onOk('add');
            this.setState({ isSubmitting: false });
            notification.error({ message: 'User could not be added' });
          }
        } else {
          notification.error({ message: 'Email is not found' });
        }
      }
    });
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
    return (
      <Form.Item label='Email'>
        {getFieldDecorator('email', {
          rules: [{ required: true, message: 'Email is required' }]
        })(
          <Input
            autoComplete='off'
            className={styles.UserInput}
            onFocus={e => e.target.select()}
            prefix={<Icon type='search' />}
          />
        )}
      </Form.Item>
    );
  }

  renderRoleDropdown(getFieldDecorator) {
    return (
      <Form.Item label='Role'>
        {getFieldDecorator('role_id', {
          rules: [{ required: true, message: 'Role is required' }],
          initialValue: 4
        })(
          <Select
            showSearch
            className={styles.UserRoleDropdown}
            notFoundContent={null}
          >
            <Option value={3}>CREATOR</Option>
            <Option value={4}>VIEWER</Option>
          </Select>
        )}
      </Form.Item>
    );
  }

  renderGroupLevelDropdown(getFieldDecorator) {
    const { company_group, group_level } = this.props;

    return company_group.data.map(({ name }, index) => (
      <Form.Item
        key={index}
        label={`Group L${index + 1} - ${name}`}
      >
        {getFieldDecorator(`group_l${index + 1}`, {
          initialValue: group_level[`level_${index + 1}_data`].length > 0 ? group_level[`level_${index + 1}_data`][0].id : null
        })(
          <Select
            className={styles.UserInput}
            notFoundContent={null}
            onSelect={value => this.handleGroupLevelDropdownSelect(index + 1, value)}
          >
            <Option value={null}>None</Option>
            {group_level[`level_${index + 1}_data`].map(({ id, name }, index) => <Option value={id} key={index}>{name}</Option>)}
          </Select>
        )}
      </Form.Item>
    ));
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Modal
        destroyOnClose
        footer={null}
        title='Add User'
        visible={this.props.visible}
        onCancel={() => this.props.onCancel('add')}
        onOk={() => this.props.onOk('add')}
        width='40rem'
      >
        <Form onSubmit={this.handleFormSubmit}>
          <div className={styles.FormContainer}>
            {this.renderUserInputField(getFieldDecorator)}
            {this.renderRoleDropdown(getFieldDecorator)}
          </div>
          <div className={styles.FormContainer}>
            {this.renderGroupLevelDropdown(getFieldDecorator)}
          </div>
          <Form.Item>
            <Button
              className={styles.ModalBtn}
              htmlType='submit'
              icon='save'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Add
            </Button>
            <Button icon='close' onClick={() => this.props.onCancel('add')}>Cancel</Button>
          </Form.Item>
        </Form>
      </Modal>
    );
  }
}

function mapStateToProps({ company_group, group_level, users }) {
  return {
    company_group,
    group_level,
    users
  };
};

export default connect(mapStateToProps, { fetchGroupLevelData })(Form.create({ name: 'add-user' })(AddUserModal));