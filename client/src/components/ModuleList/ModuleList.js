import React, { Component } from 'react';
import axios from 'axios';
import { connect } from 'react-redux';
import { Button, Icon, Table, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import { changeCompanyModules, fetchCompanyModules, fetchModules, resetCompanyModules } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import styles from './ModuleList.module.css';

const COLUMNS = [
  { title: 'MODULES', dataIndex: 'name', key: 'name' },
  { title: 'DESCRIPTIONS', dataIndex: 'description', key: 'description' }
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
    this.props.fetchModules();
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
    try {
      const { company_id, is_system_admin } = this.props.current_user.data;
      const formData = {
        company_id: is_system_admin ? this.props.filtered_company : company_id,
        modules: this.props.company_modules.data
      };
      await axios.post('/api/company_module', formData, authorizeRequest());
      message.success('Modules have been saved successfully');
    } catch (err) {
      return message.error('Unexpected error. Modules could not be saved');
    }
    this.setState({ isChanged: false, loading: false });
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
        dataSource={this.props.modules.data}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: this.props.company_modules.is_fetching || this.props.modules.is_fetching
        }}
        pagination={false}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    const { is_system_admin } = this.props.current_user.data;

    return (
      <div>
        {is_system_admin && <CompanyFilter />}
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

function mapStateToProps({ company_modules, current_user, filtered_company, modules }) {
  return {
    company_modules,
    current_user,
    filtered_company,
    modules
  };
};

export default requireAdmin(connect(mapStateToProps, { changeCompanyModules, fetchCompanyModules, fetchModules, resetCompanyModules })(ModuleList));