import React, { Component } from 'react';
import axios from 'axios';
import { connect } from 'react-redux';
import { Button, Icon, Result, Table, notification } from 'antd';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import {
  changeCompanyModules,
  fetchCompanyList,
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
      selectedCompanyId: null,
    };
    this.handleSave = this.handleSave.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchCompanyModules(request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.props.fetchCompanyModules(company_id);
    }
    this.props.fetchModules();
    this.setState({ isMounted: true });
  }

  componentWillUnmount() {
    this.props.resetCompanyModules();
  }

  handleSelect(id) {
    this.setState({ isChanged: false, selectedCompanyId: id });
    this.props.fetchCompanyModules(id);
  }

  async handleSave() {
    this.setState({ loading: true });
    try {
      const formData = {
        company_id: this.state.selectedCompanyId,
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

  renderResult() {
    return (
      <Result
        status='warning'
        subTitle='You do not have permission to view this page'
        title='Access Denied'
      />
    );
  }

  renderLoader() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderContent() {
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          onSelect={this.handleSelect}
        />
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
      </React.Fragment>
    );
  }

  render() {
    if (!this.props.current_user.data.is_system_admin) {
      return this.renderResult();
    }

    return (
      <div className={styles.ModuleContainer}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length
          ? this.renderLoader()
          : this.renderContent()}
      </div>
    );
  }
}

function mapStateToProps({
  companies,
  company_modules,
  current_user,
  modules,
}) {
  return {
    companies,
    company_modules,
    current_user,
    modules,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    changeCompanyModules,
    fetchCompanyList,
    fetchCompanyModules,
    fetchModules,
    resetCompanyModules,
  })(CompanyModule)
);
