import axios from 'axios';
import React, { Component } from 'react';
import { Table, message } from 'antd';

const TOKEN = localStorage.getItem('token');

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
      onSelect: async (record, selected) => {
        if (selected) {
          await axios.post('/api/module', { company_id: this.props.selectedCompanyId, module_id: record.id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
          message.success(`Added module ${record.name}`);
        } else {
          await axios.delete('/api/module', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { company_id: this.props.selectedCompanyId, module_id: record.id } });
          message.info(`Removed module ${record.name}`);
        }
      },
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