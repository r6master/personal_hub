import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Input, Form, Modal, message } from 'antd';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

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
    this.props.form.validateFields(async (err, { item_name }) => {
      if (!err) {
        const { current_user: { data: { company_id, is_system_admin } }, level, parentLevel, filtered_company } = this.props;
        const group_company_id = is_system_admin ? filtered_company : company_id

        try {
          this.setState({ isSubmitting: true });
          await axios.post(
            '/api/group_level',
            {
              group_company_id,
              level,
              parent_id: level === 1 ? null : parentLevel.id,
              name: item_name,
              description: ''
            },
            authorizeRequest()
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
              {getFieldDecorator('item_name', {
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

function mapStateToProps({ current_user, filtered_company }) {
  return {
    current_user,
    filtered_company
  };
}

export default connect(mapStateToProps)(Form.create({ name: 'add-group-modal' })(AddGroupModal));