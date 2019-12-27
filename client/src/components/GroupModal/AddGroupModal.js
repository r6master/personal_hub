import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Field, reduxForm } from 'redux-form';
import axios from 'axios';
import { Button, Input, Form, Modal, message } from 'antd';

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

class GroupModal extends Component {
  constructor(props) {
    super(props);
    this.handleNewFormSubmit = this.handleNewFormSubmit.bind(this);
  }

  async handleNewFormSubmit({ newLevel }) {
    const { current_user: { data: { company_id } }, level, parentLevel } = this.props;

    try {
      await axios.post(
        '/api/group_level',
        {
          level,
          id: level === 1 ? company_id : parentLevel.id,
          name: newLevel,
          description: ''
        },
        { headers: { Authorization: `Bearer ${TOKEN}` } }
      );
      await this.props.reset();
      this.props.onAddSuccess();
      message.success('Group level item has been added successfully!');
    } catch (err) {
      console.error(err);
      message.error('Unexpected error. Group level item cannot be added.');
    }
  }

  render() {
    return (
      <Modal
        destroyOnClose
        title='Add Item'
        footer={null}
        visible={this.props.visible}
        onOk={this.props.onOk}
        onCancel={this.props.onCancel}
      >
        <div>
          <p>Level: {this.props.level}</p>
          {this.props.parentLevel ? (
            <ul style={{ padding: 0, listStylePosition: 'inside' }}>
              Parent: {this.props.parentLevel.name}
            </ul>
          ) : null}
          <Form onSubmit={this.props.handleSubmit(this.handleNewFormSubmit)}>
            <Form.Item>
              <label>Name: </label>
              <Field
                name='newLevel'
                component={levelNameInput}
              />
            </Form.Item>
            <Form.Item>
              <Button
                type='primary'
                htmlType='submit'
                style={{ marginRight: '0.5rem' }}
              >
                Add
              </Button>
              <Button onClick={() => this.setState({ addModalOpen: false })}>
                Cancel
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Modal>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
}

export default connect(mapStateToProps)(reduxForm({ form: 'form' })(GroupModal));