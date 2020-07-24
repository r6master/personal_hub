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
    render: (_text, { g1_name, g2_name, g3_name, g4_name }) => (
      <Breadcrumb separator='>'>
        <Breadcrumb.Item>{g1_name}</Breadcrumb.Item>
        <Breadcrumb.Item>{g2_name}</Breadcrumb.Item>
        <Breadcrumb.Item>{g3_name}</Breadcrumb.Item>
        <Breadcrumb.Item>{g4_name}</Breadcrumb.Item>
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
          this.props.guide_mode === 'CREATE' ? this.props.resetGuideGroup() : this.props.fetchGuideGroup(this.props.guide.data.id);
        }}
        onOk={() => {
          if (this.props.guide_group.data.length > 0) this.props.onCancel();
          else message.error('You must select at least one group for this guide');
        }}
        okButtonProps={{ icon: 'check' }}
        cancelText='Cancel'
        cancelButtonProps={{ icon: 'close' }}
      >
        {this.renderGroupsTable()}
      </Modal>
    );
  }
}

function mapStateToProps({ current_user, guide, guide_mode, guide_group }) {
  return {
    current_user,
    guide,
    guide_mode,
    guide_group
  };
};

export default connect(mapStateToProps, { changeGuideGroup, fetchGuideGroup, resetGuideGroup })(AssignGuideGroupModal);