import React, { Component } from 'react';
import axios from 'axios';
import { connect } from 'react-redux';
import { Button, Form, Icon, Table, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import Loader from '../Loader';
import { fetchCompanyModules, fetchModules } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';

const COLUMNS = [{ title: 'MODULES', dataIndex: 'name', key: 'name' }];

class ModuleList extends Component {
  constructor(props) {
    super(props);
    this.state = { loading: false };
    this.handleSave = this.handleSave.bind(this);
  }

  componentDidMount() {
    this.props.fetchModules();
    const { company_id, is_system_admin } = this.props.current_user.data;
    console.log(company_id)
    if (is_system_admin) this.props.fetchCompanyModules(this.props.filtered_company);
    else this.props.fetchCompanyModules(company_id);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company !== this.props.filtered_company) this.props.fetchCompanyModules(this.props.filtered_company);
  }

  async handleSave() {
    this.setState({ loading: true });
    await axios.post('/api/module', { company_id: this.props.selectedCompanyId, module_id: this.props.selectedModules }, authorizeRequest());
    this.setState({ loading: false });
    message.success('Modules have been saved successfully');
  }

  renderModulesTable() {
    const { data } = this.props.company_modules;
    const rowSelection = {
      selectedRowKeys: data.map(({ module_id }) => module_id),
      // onChange: selectedModules => this.props.onModulesChange(selectedModules),
      // onSelect: this.props.onSaveBtn,
      // onSelectAll: this.props.onSaveBtn,
      // getCheckboxProps: () => ({
      //   disabled: !this.props.selectedCompanyId
      // })
    };

    return (
      <Table
        columns={COLUMNS}
        dataSource={this.props.modules.data}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: this.props.modules.is_fetching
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

  renderLoader() {
    return (
      <Loader
        delay={1000}
        height='60vh'
        tip='Please wait while fetching domain list...'
      />
    );
  }

  render() {
    return (
      <div>
        <CompanyFilter />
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

export default connect(mapStateToProps, { fetchCompanyModules, fetchModules })(Form.create({ name: 'add-domain' })(ModuleList));