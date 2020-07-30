import React, { Component } from 'react';
import { Input, Form, Modal } from 'antd';
import styles from './Modals.module.css';

class AddGroupModal extends Component {
  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Modal
        destroyOnClose
        closable={false}
        title='Add Item'
        okButtonProps={{ icon: 'plus', loading: this.props.isSubmitting }}
        okText='Add'
        cancelButtonProps={{ icon: 'close' }}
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
          <Form>
            <Form.Item>
              {getFieldDecorator('item_name', {
                rules: [{ required: true, message: 'Level name is required' }]
              })(
                <Input
                  autoFocus
                  autoComplete='off'
                  className={styles.GroupInput}
                  placeholder='Enter a level name'
                />
              )}
            </Form.Item>
          </Form>
        </div>
      </Modal>
    );
  }
}

export default Form.create({ name: 'add-group-modal' })(AddGroupModal);