import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, Table } from 'antd';
import { changeGuideGroup } from '../../actions';
import styles from './Modals.module.css';

const COLUMNS = [{ title: 'GROUP', dataIndex: 'group', key: 'group' }];

class AssignGuideGroupModal extends Component {
  renderGroupsTable() {
    const { data, is_fetching } = this.props.guide_group;
    const rowSelection = {
      selectedRowKeys: data.map(({ group_id }) => group_id),
      onChange: (_selectedRowKeys, selectedRows) => this.props.changeGuideGroup(selectedRows)
    };

    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={this.props.current_user.data.group_roles}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: is_fetching
        }}
        pagination={false}
        rowKey={({ group_id }) => group_id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    return (
      <Modal
        visible={this.props.isGuideGroupModalVisible}
        onCancel={this.props.onCancel}
        onOk={this.props.onCancel}
      >
        {this.renderGroupsTable()}
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, guide, guide_group }) {
  return {
    current_user,
    guide,
    guide_group
  };
};

export default connect(mapStateToProps, { changeGuideGroup })(AssignGuideGroupModal);