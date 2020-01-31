import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Modal, Table } from 'antd';

class AssignGroupModal extends Component {
  renderGroupColumn() {
    return this.props.company_group.data.map(({ level, name }) => (
      {
        title: name,
        dataIndex: `group_l${level}`,
        key: `group_l${level}`,
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a[`group_l${level}`] > b[`group_l${level}`] ? 1 : -1
      }
    ));
  }

  renderGroupLevelTable() {
    const COLUMNS = this.renderGroupColumn();
    const rowSelection = {
      selectedRowKeys: this.props.selectedRowKeys,
      onChange: selectedRowKeys => this.props.handleOnChange(selectedRowKeys),
      onSelect: (_record, _selected, selectedRows) => this.props.handleOnSelect(selectedRows),
      onSelectAll: (_selected, selectedRows) => this.props.handleOnSelect(selectedRows)
    };

    return (
      <Table
        columns={COLUMNS}
        dataSource={this.props.companyGroupDetail}
        pagination={{ pageSize: 10 }}
        rowKey={record => `${record.l1_id}${record.l2_id}${record.l3_id}${record.l4_id}`}
        rowSelection={rowSelection}
        size='middle'
        tableLayout={undefined}
      />
    );
  }

  render() {
    return (
      <Modal
        destroyOnClose
        title='Assign Group'
        footer={null}
        closable={false}
        visible={this.props.isVisible}
        onOk={this.props.handleOnOk}
        onCancel={this.props.handleOnCancel}
      >
        <p>Select Groups</p>
        {this.renderGroupLevelTable()}
        <Button icon='close' onClick={this.props.handleOnCancel}>Close</Button>
      </Modal>
    );
  }
}

function mapStateToProps({ company_group }) {
  return {
    company_group
  };
}

export default connect(mapStateToProps)(AssignGroupModal);