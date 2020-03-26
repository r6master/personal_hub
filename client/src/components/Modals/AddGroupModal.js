import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Input, Form, Modal, message } from 'antd';
import styles from './Modals.module.css';

const TOKEN = localStorage.getItem('token');

class AddGroupModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false
    };
    this.handleNewFormSubmit = this.handleNewFormSubmit.bind(this);
  }

  handleNewFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, { newLevel }) => {
      if (!err) {
        const { current_user: { data: { company_id, is_admin } }, level, parentLevel, selectedCompanyId } = this.props;
        const id = is_admin ? selectedCompanyId : company_id

        try {
          this.setState({ isSubmitting: true });
          await axios.post(
            '/api/group_level',
            {
              level,
              id: level === 1 ? id : parentLevel.id,
              name: newLevel,
              description: ''
            },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );
          this.props.onAddSuccess();
          this.setState({ isSubmitting: false });
          message.success('Group level item has been added successfully!');
        } catch (err) {
          this.setState({ isSubmitting: false });
          message.error('Unexpected error. Group level item cannot be added.');
        }
      }
    });
  }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Modal
        destroyOnClose
        title='Add Item'
        footer={null}
        closable={false}
        visible={this.props.visible}
        onOk={this.props.onOk}
        onCancel={this.props.onCancel}
      >
        <div>
          <p>Level: {this.props.level}</p>
          {this.props.parentLevel ? (
            <ul className={styles.GroupList}>
              Parent: {this.props.parentLevel.name}
            </ul>
          ) : null}
          <Form onSubmit={this.handleNewFormSubmit}>
            <Form.Item>
              {getFieldDecorator('newLevel', {
                rules: [{ required: true, message: 'Level name is required' }]
              })(
                <Input
                  autoFocus
                  className={styles.GroupInput}
                  type='text'
                  placeholder='Name'
                  autoComplete='off'
                />
              )}
            </Form.Item>
            <Form.Item>
              <Button
                className={styles.ModalBtn}
                htmlType='submit'
                icon='plus'
                loading={this.state.isSubmitting}
                type='primary'
              >
                Add
              </Button>
              <Button icon='close' onClick={this.props.onCancel}>Cancel</Button>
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

export default connect(mapStateToProps)(Form.create({ name: 'add-group-modal' })(AddGroupModal));