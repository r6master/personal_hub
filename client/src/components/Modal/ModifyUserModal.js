import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, message, Modal, Select } from 'antd';
import { fetchGroupLevelData } from '../../actions';
import styles from './Modal.module.css';

const { Option } = Select;

const TOKEN = localStorage.getItem('token');

class ModifyUserModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.visible === false && this.props.visible === true) {
      this.props.fetchGroupLevelData(1, this.props.data.company_id);
      this.props.fetchGroupLevelData(2, this.props.data.g1_id);
      this.props.fetchGroupLevelData(3, this.props.data.g2_id);
      this.props.fetchGroupLevelData(4, this.props.data.g3_id);
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        try {
          this.setState({ isSubmitting: true });
          await axios.put('/api/user/modify', value, { headers: { Authorization: `Bearer ${TOKEN}` } });
          this.props.onSuccess();
          this.props.onOk();
          this.setState({ isSubmitting: false });
          message.success('User infomation has been updated');
        } catch (err) {
          console.error(err);
          this.props.onCancel();
          this.setState({ isSubmitting: false });
          message.error('Unexpected error. User info could not be updated');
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
              style={{ width: '15rem', marginRight: '1rem' }}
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
            initialValue: data.role === 'VIEWER' ? 4 : data.role === 'CREATOR' ? 3 : data.role === 'MANAGER' ? 2 : 'ADMIN'
          })(
            <Select
              disabled={this.props.data.role === 'ADMIN' ? true : false}
              style={{ width: '15rem' }}
            >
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
              initialValue: levelData ? levelData.id : null
            })(
              <Select
                disabled={this.props.data.role === 'ADMIN' ? true : false}
                notFoundContent={null}
                onSelect={value => this.handleGroupLevelDropdownSelect(index + 1, value)}
                style={{ width: '15rem', marginRight: '1rem' }}
              >
                <Option value={null}>None</Option>
                {group_level[`level_${index + 1}_data`].map(({ id, name }, index) => <Option key={index} value={id}>{name}</Option>)}
              </Select>
            )}
          </Form.Item>
        )
      });
    }

    return null;
  }

  renderSaveButton() {
    const { data } = this.props;

    if (data && data.role === 'ADMIN') {
      return null;
    }

    return (
      <Button
        htmlType='submit'
        loading={this.state.isSubmitting}
        style={{ marginRight: '0.5rem' }}
        type='primary'
      >
        Save
      </Button>
    );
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
            {this.renderSaveButton()}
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