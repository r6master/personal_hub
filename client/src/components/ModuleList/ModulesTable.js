import axios from 'axios';
import React, { Component } from 'react';
import { Button, Table, message, Icon } from 'antd';
import { authorizeRequest } from '../../utils/token';

class ModulesTable extends Component {
  constructor(props) {
    super(props);
    this.state = { loading: false };
    this.handleSave = this.handleSave.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) this.props.fetchModules();
    else this.props.fetchModules(company_id);
  }

  async handleSave() {
    this.setState({ loading: true });
    await axios.post('/api/module', { company_id: this.props.selectedCompanyId, module_id: this.props.selectedModules }, authorizeRequest());
    this.setState({ loading: false });
    message.success('Modules have been saved successfully');
  }

  renderModulesTable() {
    const COLUMNS = [
      {
        title: 'Type',
        dataIndex: 'name',
        key: 'name',
      }
    ];
    const MODULES = [
      { id: 1, name: 'Maintenance' },
      { id: 2, name: 'IoT' },
      { id: 3, name: 'Guide' },
      { id: 4, name: 'CMS' }
    ]
    const rowSelection = {
      selectedRowKeys: this.props.selectedModules,
      onChange: selectedModules => this.props.onModulesChange(selectedModules),
      onSelect: this.props.onSaveBtn,
      onSelectAll: this.props.onSaveBtn,
      getCheckboxProps: () => ({
        disabled: !this.props.selectedCompanyId
      })
    };

    return (
      <Table
        columns={COLUMNS}
        dataSource={MODULES}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: this.props.isLoading
        }}
        pagination={false}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
        size='middle'
        style={{
          boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
          marginBottom: '1em',
          width: '70%'
        }}
      />
    );
  }

  render() {
    return (
      <>
        {this.renderModulesTable()}
        <Button
          disabled={this.props.disabled || this.state.loading}
          icon='save'
          loading={this.state.loading}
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