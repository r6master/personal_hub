import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, Typography, notification, Form } from 'antd';
import styles from './Modals.module.css';

const { Text } = Typography;

class DeleteGroupModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isDeleting: false };
  }

  render() {
    const { name } = this.props.groups.selected_group_detail;
    const path = this.props.groups.selected_group_hierarchy || '';

    return (
      <Modal
        destroyOnClose
        title='Delete Item'
        visible={this.props.visible}
        onOk={this.props.onOk}
        onCancel={this.props.onCancel}
        okText='Yes'
        cancelText='No'
        okButtonProps={{
          ghost: true,
          type: 'danger',
          icon: 'check',
          loading: this.state.isDeleting,
        }}
        cancelButtonProps={{ icon: 'close' }}
      >
        <Typography>Are you sure you want to delete this item?</Typography>
        <Typography>
          <Text strong>Hierarchy:</Text> {path}
        </Typography>
        <Typography>
          <Text strong>Name:</Text> {name}
        </Typography>
      </Modal>
    );
  }
}

function mapStateToProps({ groups }) {
  return {
    groups,
  };
}

export default connect(mapStateToProps)((Form.create({ name: "delete-group-modal" }))(DeleteGroupModal));
