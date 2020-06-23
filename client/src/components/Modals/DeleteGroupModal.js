import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Modal, message } from 'antd';
import axios from 'axios';
import { fetchToken } from '../../utils/token';
import styles from './Modals.module.css';

class DeleteGroupModal extends Component {
  state = {
    isDeleting: false
  };

  render() {
    const { level, name, id } = this.props.group_level.selected_group_level_item;
    const childrenData = this.props.group_level[`level_${level + 1}_data`] || [];
    const parentData = this.props.group_level[`level_${level - 1}_data`]
      ? this.props.group_level[`level_${level - 1}_data`].filter(({ id }) => id === this.props.group_level.selected_group_level_item.parent_id)
      : [];

    return (
      <Modal
        destroyOnClose
        title='Delete Item'
        footer={null}
        closable={false}
        visible={this.props.visible}
        onOk={this.props.onOk}
        onCancel={this.props.onCancel}
      >
        <p>Level: {level}</p>
        <p>Name: {name}</p>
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
        {level < 4 && <p className={styles.DeleteWarning}><Icon type='warning' /> Warning: Deleting this item will also delete it's children</p>}
        <Button
          className={styles.ModalBtn}
          loading={this.state.isDeleting}
          icon='delete'
          type='danger'
          onClick={async () => {
            this.setState({ isDeleting: true });
            try {
              await axios.delete('/api/group_level', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id, childrenData } });
              this.props.onDeleteSuccess();
              message.info('Group level item has been deleted successfully!');
            } catch (err) {
              message.error('Unexpected error. Group level item cannot be deleted.');
            }
            this.setState({ isDeleting: false });
          }}
        >
          Delete
        </Button>
        <Button icon='close' onClick={this.props.onCancel}>Cancel</Button>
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