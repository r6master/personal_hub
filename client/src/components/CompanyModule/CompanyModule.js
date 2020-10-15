import React, { Component } from 'react';
import axios from 'axios';
import { connect } from 'react-redux';
import { Button, Icon, Result, Table, notification } from 'antd';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import {
  changeCompanyModules,
  fetchCompanyModules,
  fetchModules,
  resetCompanyModules,
} from '../../actions';
import { authorizeRequest } from '../../utils/token';
import withAdmin from '../../hocs/withAdmin';
import styles from './CompanyModule.module.css';

const COLUMNS = [
  { title: 'MODULES', dataIndex: 'name', key: 'name' },
  { title: 'DESCRIPTIONS', dataIndex: 'description', key: 'description' },
];

class CompanyModule extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isChanged: false,
      isMounted: false,
      loading: false,
    };
    this.handleSave = this.handleSave.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (!is_system_admin) this.props.fetchCompanyModules(company_id);
    this.props.fetchModules();
    this.setState({ isMounted: true });
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
      this.setState({ isChanged: false });
      this.props.fetchCompanyModules(this.props.filtered_company_id);
    }
    if (
      this.props.filtered_company_id &&
      !prevState.isMounted &&
      this.state.isMounted
    ) {
      this.props.fetchCompanyModules(this.props.filtered_company_id);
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
        company_id: is_system_admin
          ? this.props.filtered_company_id
          : company_id,
        modules: this.props.company_modules.data,
      };
      await axios.post('/api/company_module', formData, authorizeRequest());
      notification.success({ message: 'Modules have been saved successfully' });
    } catch (err) {
      return notification.error({ message: 'Modules could not be saved' });
    }
    this.setState({ isChanged: false, loading: false });
  }

  renderModulesTable() {
    const { data } = this.props.company_modules;
    const rowSelection = {
      selectedRowKeys: data.map(({ id }) => id),
      onChange: (_selectedRowKeys, selectedRows) =>
        this.props.changeCompanyModules(selectedRows),
      onSelect: () => this.setState({ isChanged: true }),
      onSelectAll: () => this.setState({ isChanged: true }),
    };

    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={this.props.modules.data.filter(
          ({ name }) => name !== 'Setting'
        )}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning:
            this.props.company_modules.is_fetching ||
            this.props.modules.is_fetching,
        }}
        pagination={false}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
        size='middle'
      />
    );
  }

  render() {
    if (!this.props.current_user.data.is_system_admin) {
      return (
        <Result
          status='warning'
          subTitle='You do not have permission to view this page'
          title='Access Denied'
        />
      );
    }
    return (
      <div className={styles.ModuleContainer}>
        <CompanyFilterDropdown />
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

function mapStateToProps({
  company_modules,
  current_user,
  filtered_company_id,
  modules,
}) {
  return {
    company_modules,
    current_user,
    filtered_company_id,
    modules,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    changeCompanyModules,
    fetchCompanyModules,
    fetchModules,
    resetCompanyModules,
  })(CompanyModule)
);
