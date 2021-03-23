import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, Typography, notification } from 'antd';
import axios from 'axios';
import { fetchToken } from '../../utils/token';
import styles from './Modals.module.css';

const { Text } = Typography;

class DeleteGroupModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isDeleting: false };
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  async handleModalOk() {
    const { id, level } = this.props.group_level.selected_group_level_item;
    this.setState({ isDeleting: true });
    try {
      await axios.delete('/api/group_level', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id, level },
      });
      this.setState({ isDeleting: false });
      this.props.onDeleteSuccess(id, level);
      notification.success({ message: 'Group level item has been deleted' });
    } catch (err) {
      this.setState({ isDeleting: false });
      this.props.onCancel();
      notification.error({ message: 'Group level item cannot be deleted' });
    }
  }

  render() {
    const { level, name } = this.props.group_level.selected_group_level_item;
    const childrenData =
      this.props.group_level[`level_${level + 1}_data`] || [];
    const parentData = this.props.group_level[`level_${level - 1}_data`]
      ? this.props.group_level[`level_${level - 1}_data`].filter(
          ({ id }) =>
            id === this.props.group_level.selected_group_level_item.parent_id
        )
      : [];

    return (
      <Modal
        destroyOnClose
        title='Delete Item'
        visible={this.props.visible}
        onOk={this.handleModalOk}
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
          <Text strong>Name:</Text> {name}
        </Typography>
        <Typography>
          <Text strong>Level:</Text> {level}
        </Typography>
        {parentData.length > 0 ? (
          <ul className={styles.GroupList}>
            Parent:{' '}
            {parentData.map(({ id, name }) => (
              <li key={id} className={styles.GroupListItem}>
                {name}
              </li>
            ))}
          </ul>
        ) : null}
        {childrenData.length > 0 ? (
          <ul className={styles.GroupList}>
            Children:{' '}
            {childrenData.map(({ id, name }) => (
              <li key={id} className={styles.GroupListItem}>
                {name}
              </li>
            ))}
          </ul>
        ) : null}
        {level < 4 && (
          <Text type='danger'>
            <Icon theme='twoTone' twoToneColor='red' type='warning' /> Deleting
            this item will also delete it's children
          </Text>
        )}
      </Modal>
    );
  }
}

function mapStateToProps({ group_level }) {
  return {
    group_level,
  };
}

export default connect(mapStateToProps)(DeleteGroupModal);
