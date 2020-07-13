import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Breadcrumb, Icon, Modal, Table } from 'antd';
import { changeResourceGroup, fetchResourceGroup } from '../../actions';
import styles from './Modals.module.css';

const columns = [
  {
    title: 'GROUP',
    dataIndex: 'group',
    key: 'group',
    render: (text, { top_parent, upper_parent, parent }) => (
      <Breadcrumb separator='>'>
        {top_parent && <Breadcrumb.Item>{top_parent}</Breadcrumb.Item>}
        {upper_parent && <Breadcrumb.Item>{upper_parent}</Breadcrumb.Item>}
        {parent && <Breadcrumb.Item>{parent}</Breadcrumb.Item>}
        <Breadcrumb.Item>{text}</Breadcrumb.Item>
      </Breadcrumb>
    )
  }
];

class AssignGuideGroupModal extends Component {
  renderGroupsTable() {
    const { data, is_fetching } = this.props.resource_group;
    const rowSelection = {
      selectedRowKeys: data.map(({ group_id }) => group_id),
      onChange: (_selectedRowKeys, selectedRows) => {
        this.props.changeResourceGroup(selectedRows);
        this.props.onResourceGroupChange();
      }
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
        visible={this.props.visible}
        onCancel={() => {
          this.props.onCancel();
          this.props.fetchResourceGroup(this.props.resource.data.id);
        }}
        onOk={this.props.onCancel}
      >
        {this.renderGroupsTable()}
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, resource, resource_group }) {
  return {
    current_user,
    resource,
    resource_group
  };
};

export default connect(mapStateToProps, { changeResourceGroup, fetchResourceGroup })(AssignGuideGroupModal);