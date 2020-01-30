import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Modal, message } from 'antd';
import axios from 'axios';

const TOKEN = localStorage.getItem('token');

class DeleteGroupModal extends Component {
  state = {
    isDeleting: false
  };

  render() {
    const { level, name, id } = this.props.group_level.selected_group_level_item;
    const parentId = `l${level - 1}_id`;
    const childrenData = this.props.group_level[`level_${level + 1}_data`] || [];
    const parentData = this.props.group_level[`level_${level - 1}_data`]
      ? this.props.group_level[`level_${level - 1}_data`].filter(({ id }) => id === this.props.group_level.selected_group_level_item[parentId])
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
        {parentData.length > 0 ? (
          <ul style={{ padding: 0, listStylePosition: 'inside' }}>
            Parent: {parentData.map(({ id, name }) => <li key={id}>{name}</li>)}
          </ul>
        ) : null}
        {childrenData.length > 0 ? (
          <ul style={{ padding: 0, listStylePosition: 'inside' }}>
            Children: {childrenData.map(({ id, name }) => <li key={id}>{name}</li>)}
          </ul>
        ) : null}
        <Button
          loading={this.state.isDeleting}
          icon='delete'
          type='danger'
          style={{ marginRight: '0.5em' }}
          onClick={async () => {
            try {
              this.setState({ isDeleting: true });
              await axios.delete(`/api/group_level?level=${level}`, { headers: { Authorization: `Bearer ${TOKEN}` }, data: { id } });
              this.props.onDeleteSuccess();
              this.setState({ isDeleting: false });
              message.success('Group level item has been deleted successfully!');
            } catch (err) {
              this.setState({ isDeleting: false });
              message.error('Unexpected error. Group level item cannot be deleted.');
            }
          }}
        >
          Delete
        </Button>
        <Button icon='close' onClick={this.props.onCancel}>Cancel</Button>
      </Modal >
    );
  }
}

function mapStateToProps({ group_level }) {
  return {
    group_level
  };
}

export default connect(mapStateToProps)(DeleteGroupModal);