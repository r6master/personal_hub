import React, { Component } from 'react';
import axios from 'axios';
import { connect } from 'react-redux';
import { Button, Icon, Table, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import { changeCompanyModules, fetchCompanyModules, resetCompanyModules } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import styles from './ModuleList.module.css';

const COLUMNS = [
  { title: 'MODULES', dataIndex: 'name', key: 'name' },
  { title: 'DESCRIPTIONS', dataIndex: 'description', key: 'description' }
];

const MODULES = [
  { id: 1, name: 'Guide', description: 'Procedural, AR guide viewer' },
  { id: 2, name: 'AR Creator', description: 'Xync Studio' },
  { id: 3, name: 'Procedure Creator', description: 'Procedural guide creator' },
  { id: 4, name: 'Analytics', description: 'Analytics' },
  { id: 5, name: 'Remote', description: 'Remote support' },
  { id: 6, name: 'Presentation', description: 'AR, procedural presentation' }
];

class ModuleList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isChanged: false,
      loading: false
    };
    this.handleSave = this.handleSave.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (company_id) {
      if (is_system_admin) this.props.fetchCompanyModules(this.props.filtered_company);
      else this.props.fetchCompanyModules(company_id);
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company !== this.props.filtered_company) {
      this.setState({ isChanged: false });
      this.props.fetchCompanyModules(this.props.filtered_company);
    }
  }

  componentWillUnmount() {
    this.props.resetCompanyModules();
  }

  async handleSave() {
    this.setState({ loading: true });
    const { company_id, is_system_admin } = this.props.current_user.data;
    const formData = {
      company_id: is_system_admin ? this.props.filtered_company : company_id,
      modules: this.props.company_modules.data
    };
    await axios.post('/api/company_module', formData, authorizeRequest());
    this.setState({ isChanged: false, loading: false });
    message.success('Modules have been saved successfully');
  }

  renderModulesTable() {
    const { data } = this.props.company_modules;
    const rowSelection = {
      selectedRowKeys: data.map(({ id }) => id),
      onChange: (_selectedRowKeys, selectedRows) => this.props.changeCompanyModules(selectedRows),
      onSelect: () => this.setState({ isChanged: true }),
      onSelectAll: () => this.setState({ isChanged: true })
    };

    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={MODULES}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: this.props.company_modules.is_fetching
        }}
        pagination={false}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    return (
      <div>
        <CompanyFilter />
        {this.renderModulesTable()}
        <Button
          disabled={!this.state['isChanged' || 'loading']}
          icon='save'
          loading={this.state.loading}
          type='primary'
          onClick={this.handleSave}
        >
          Save
        </Button>
      </div>
    );
  }
}

function mapStateToProps({ company_modules, current_user, filtered_company }) {
  return {
    company_modules,
    current_user,
    filtered_company
  };
};

export default requireAdmin(connect(mapStateToProps, { changeCompanyModules, fetchCompanyModules, resetCompanyModules })(ModuleList));