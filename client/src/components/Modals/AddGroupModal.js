import React, { Component } from 'react';
import { Input, Form, Modal, Typography } from 'antd';
import { connect } from 'react-redux';
import styles from './Modals.module.css';
import {
  fetchGroupHierarchyData
} from '../../actions';

const { Text } = Typography;

class AddGroupModal extends Component {
  render() {
    const { getFieldDecorator } = this.props.form;
    const path = this.props.groups.selected_group_item !== 'NULL' ? this.props.groups.selected_group_hierarchy : 'ALL';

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
            <Text strong>Hierarchy:</Text> {path}
          </Typography>
          <Form>
            <Form.Item label='Name'>
              {getFieldDecorator('name', {
                rules: [{ required: true, message: 'name is required' }],
              })(
                <Input
                  autoFocus
                  autoComplete='off'
                  className={styles.GroupInput}
                  placeholder='Enter an name'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('description', {})(
                <Input
                  autoComplete='off'
                  className={styles.GroupInput}
                  placeholder='Enter an description'
                />
              )}
            </Form.Item>
          </Form>
        </div>
      </Modal>
    );
  }
}

function mapStateToProps({ groups }) {
  return {
    groups,
  };
}

export default connect(mapStateToProps,{fetchGroupHierarchyData})(Form.create({ name: 'add-group-modal' })(AddGroupModal));
