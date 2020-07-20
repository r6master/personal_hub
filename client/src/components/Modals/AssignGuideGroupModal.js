import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Breadcrumb, Icon, Modal, Table, message } from 'antd';
import { changeGuideGroup, fetchGuideGroup, resetGuideGroup } from '../../actions';
import styles from './Modals.module.css';

const columns = [
  {
    title: 'GROUP',
    dataIndex: 'group',
    key: 'group',
    render: (text, { top_parent, upper_parent, parent }) => (
      <Breadcrumb separator='>'>
        <Breadcrumb.Item>{top_parent}</Breadcrumb.Item>
        <Breadcrumb.Item>{upper_parent}</Breadcrumb.Item>
        <Breadcrumb.Item>{parent}</Breadcrumb.Item>
        <Breadcrumb.Item>{text}</Breadcrumb.Item>
      </Breadcrumb>
    )
  }
];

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
        columns={columns}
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
        closable={false}
        title='Assign Group'
        visible={this.props.visible}
        onCancel={() => {
          this.props.onCancel();
          this.props.mode === 'CREATE' ? this.props.resetGuideGroup() : this.props.fetchGuideGroup(this.props.guide.data.id);
        }}
        onOk={() => {
          if (this.props.guide_group.data.length > 0) this.props.onCancel();
          else message.error('You must select at least one group for this guide');
        }}
        okButtonProps={{ icon: 'check' }}
        cancelText='Close'
        cancelButtonProps={{ icon: 'close' }}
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

export default connect(mapStateToProps, { changeGuideGroup, fetchGuideGroup, resetGuideGroup })(AssignGuideGroupModal);