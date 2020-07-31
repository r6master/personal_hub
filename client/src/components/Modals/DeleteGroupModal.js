import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, notification } from 'antd';
import axios from 'axios';
import { fetchToken } from '../../utils/token';
import styles from './Modals.module.css';

class DeleteGroupModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isDeleting: false };
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  async handleModalOk() {
    const { level, id } = this.props.group_level.selected_group_level_item;
    this.setState({ isDeleting: true });
    try {
      await axios.delete('/api/group_level', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id, level } });
      this.setState({ isDeleting: false });
      this.props.onDeleteSuccess();
      notification.success({ message: 'Group level item has been deleted successfully!' });
    } catch (err) {
      this.setState({ isDeleting: false });
      this.props.onCancel();
      notification.error({ message: 'Group level item cannot be deleted' });
    }
  }

  render() {
    const { level, name } = this.props.group_level.selected_group_level_item;
    const childrenData = this.props.group_level[`level_${level + 1}_data`] || [];
    const parentData = this.props.group_level[`level_${level - 1}_data`]
      ? this.props.group_level[`level_${level - 1}_data`].filter(({ id }) => id === this.props.group_level.selected_group_level_item.parent_id)
      : [];

    return (
      <Modal
        destroyOnClose
        closable={false}
        title='Delete Item'
        visible={this.props.visible}
        onOk={this.handleModalOk}
        onCancel={this.props.onCancel}
        okText='Yes'
        okButtonProps={{ type: 'danger', icon: 'delete', loading: this.state.isDeleting }}
        cancelButtonProps={{ icon: 'close' }}
      >
        <p>The following item will be deleted:</p>
        <h1>{name}</h1>
        <p>Level: {level}</p>
        {parentData.length > 0
          ? (
            <ul className={styles.GroupList}>
              Parent: {parentData.map(({ id, name }) => <li key={id}>{name}</li>)}
            </ul>
          )
          : null}
        {childrenData.length > 0
          ? (
            <ul className={styles.GroupList}>
              Children: {childrenData.map(({ id, name }) => <li key={id}>{name}</li>)}
            </ul>
          )
          : null}
        <p>Are you sure you want to delete this item?</p>
        {level < 4 && <p className={styles.DeleteWarning}><Icon type='warning' /> Warning: Deleting this item will also delete it's children</p>}
      </Modal>
    );
  }
}

function mapStateToProps({ group_level }) {
  return {
    group_level
  };
}

export default connect(mapStateToProps)(DeleteGroupModal);