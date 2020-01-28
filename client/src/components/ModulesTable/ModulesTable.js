import axios from 'axios';
import React, { Component } from 'react';
import { Button, Table, message } from 'antd';

const TOKEN = localStorage.getItem('token');
const AUTHENTICATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class ModulesTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      disabled: true,
      loading: false
    };
    this.handleSave = this.handleSave.bind(this);
  }

  async handleSave() {
    this.setState({ loading: true });
    await axios.post('/api/module', { company_id: this.props.selectedCompanyId, module_id: this.props.selectedModules }, AUTHENTICATION);
    this.setState({ loading: false });
    message.success('Modules have been saved successfully');
  }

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
      onSelect: () => this.setState({ disabled: false }),
      onSelectAll: () => this.setState({ disabled: false })
    };

    return (
      <Table
        columns={COLUMNS}
        dataSource={MODULES}
        loading={this.props.isFetching}
        pagination={false}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
        size='middle'
        style={{ marginBottom: '0.5rem', width: '90%' }}
      />
    );
  }

  render() {
    return (
      <>
        {this.renderModulesTable()}
        <Button
          disabled={this.state.disabled || this.state.loading}
          loading={this.state.loading}
          ghost
          type='primary'
          onClick={this.handleSave}
        >
          Save
        </Button>
      </>
    );
  }
}

export default ModulesTable;