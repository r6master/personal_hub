import React, { Component } from 'react';
import { Input, Form, Modal, Typography } from 'antd';
import styles from './Modals.module.css';

const { Text } = Typography;

class AddGroupModal extends Component {
  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <Modal
        destroyOnClose
        title='Add Item'
        okButtonProps={{ icon: 'plus', loading: this.props.isSubmitting }}
        okText='Add'
        cancelButtonProps={{ icon: 'close' }}
        visible={this.props.visible}
        onOk={this.props.onOk}
        onCancel={this.props.onCancel}
      >
        <div>
          <Typography>
            <Text strong>Level:</Text> {this.props.level}
          </Typography>
          {this.props.parentLevel ? (
            <ul className={styles.GroupList}>
              <Text strong>Parent:</Text> {this.props.parentLevel.name}
            </ul>
          ) : null}
          <Form>
            <Form.Item>
              {getFieldDecorator('item_name', {
                rules: [{ required: true, message: 'Item name is required' }],
              })(
                <Input
                  autoFocus
                  autoComplete='off'
                  className={styles.GroupInput}
                  placeholder='Enter an item name'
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
