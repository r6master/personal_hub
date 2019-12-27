import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Field, reduxForm } from 'redux-form';
import { Button, Input, Form, Modal, message } from 'antd';
import axios from 'axios';

const levelNameInput = ({ input }) => {
  return (
    <Input
      {...input}
      autoFocus
      autoComplete='off'
      style={{ width: '10rem' }}
    />
  );
};

const TOKEN = localStorage.getItem('token');

class ModifyGroupModal extends Component {
  constructor(props) {
    super(props);
    this.handleFormEdit = this.handleFormEdit.bind(this);
  }

  async handleFormEdit({ name }) {
    const { id, level } = this.props.group_level.selected_group_level_item;

    try {
      await axios.put(`/api/group_level?level=${level}`, { name, id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
      await this.props.reset();
      this.props.onModifySuccess();
      message.success('Group level item has been updated successfully!');
    } catch (err) {
      console.error(err);
      message.error('Unexpected error. Group level item cannot be updated.');
    }
  }

  render() {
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
        visible={this.props.visible}
        onOk={this.props.onOk}
        onCancel={this.props.onCancel}
      >
        <p>Level: {level}</p>
        <Form onSubmit={this.props.handleSubmit(this.handleFormEdit)}>
          <Form.Item>
            <label>Name: </label>
            <Field
              name='name'
              component={levelNameInput}
            />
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
              type='primary'
              htmlType='submit'
              style={{ marginRight: '0.5rem' }}
            >
              Save
            </Button>
            <Button onClick={() => this.setState({ modifyModalOpen: false })}>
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
    group_level,
    initialValues: { name: group_level.selected_group_level_item.name }
  };
}

export default connect(mapStateToProps)(reduxForm({ form: 'form', enableReinitialize: true })(ModifyGroupModal));