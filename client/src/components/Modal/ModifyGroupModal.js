import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Input, Form, Modal, message } from 'antd';
import axios from 'axios';

const TOKEN = localStorage.getItem('token');

class ModifyGroupModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, { name }) => {
      if (!err) {
        const { id, level } = this.props.group_level.selected_group_level_item;

        try {
          this.setState({ isSubmitting: true });
          await axios.put(`/api/group_level?level=${level}`, { name, id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
          this.props.onModifySuccess();
          this.setState({ isSubmitting: false });
          message.success('Group level item has been updated successfully!');
        } catch (err) {
          console.error(err);
          this.setState({ isSubmitting: false });
          message.error('Unexpected error. Group level item cannot be updated.');
        }
      }
    });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    const { level } = this.props.group_level.selected_group_level_item;
    const parentId = `l${level - 1}_id`;
    const childrenData = this.props.group_level[`level_${level + 1}_data`] || [];
    const parentData = this.props.group_level[`level_${level - 1}_data`]
      ? this.props.group_level[`level_${level - 1}_data`].filter(({ id }) => id === this.props.group_level.selected_group_level_item[parentId])
      : [];

    return (
      <Modal
        destroyOnClose
        title='Modify Item'
        footer={null}
        closable={false}
        visible={this.props.visible}
        onOk={this.props.onOk}
        onCancel={this.props.onCancel}
      >
        <p>Level: {level}</p>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item>
            {getFieldDecorator('name', {
              rules: [{ required: true, message: 'Please enter the name!' }],
              initialValue: this.props.group_level.selected_group_level_item.name
            })(
              <Input
                autoFocus
                type='text'
                placeholder='Name'
                autoComplete='off'
                style={{ width: '15rem' }}
              />
            )}
          </Form.Item>
          <div>
            {parentData.length > 0 ? (
              <ul style={{ padding: 0, listStylePosition: 'inside' }}>
                Parent: {parentData.map(({ id, name }) => <li key={id}>{name}</li>)}
              </ul>
            ) : null}
            {childrenData.length > 0 ? (
              <ul style={{ padding: 0, listStylePosition: 'inside' }}>
                Children: {childrenData.map(({ id, name }) => <li key={id}>{name}</li>)}
              </ul>
            ) : null}
          </div>
          <Form.Item>
            <Button
              disabled={!isFieldsTouched()}
              htmlType='submit'
              loading={this.state.isSubmitting}
              type='primary'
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

function mapStateToProps({ group_level }) {
  return {
    group_level
  };
}

export default connect(mapStateToProps)(Form.create({ name: 'add-group-modal' })(ModifyGroupModal));