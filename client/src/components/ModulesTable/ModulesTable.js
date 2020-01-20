import React, { Component } from 'react';
import { Table } from 'antd';

class ModulesTable extends Component {
  renderModulesTable() {
    const COLUMNS = [
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
      }
    ];
    const MODULES = [
      { id: 1, name: 'Maintenance' },
      { id: 2, name: 'IoT' },
      { id: 3, name: 'ToDo' },
      { id: 4, name: 'CMS' }
    ]
    const rowSelection = {
      selectedRowKeys: this.props.selectedModules,
      onChange: selectedModules => this.props.onModulesChange(selectedModules),
      onSelect: (_record, _selected, selectedRows) => console.log(selectedRows),
      onSelectAll: (_selected, selectedRows) => console.log(selectedRows)
    };

    return (
      <Table
        columns={COLUMNS}
        pagination={false}
        dataSource={MODULES}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    return this.renderModulesTable();
  }
}

export default ModulesTable;