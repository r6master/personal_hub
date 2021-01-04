import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import axios from 'axios';
import { Button, Checkbox, Form, notification } from 'antd';
import {
  addCompanyRole,
  addRolePermissions,
  changeRoleName,
  deleteCompanyRole,
  deleteRolePermissions,
  fetchCompanyList,
  fetchPermissions,
  fetchRolePermissions,
  resetPermissions,
  resetRolePermissions,
} from '../../actions';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import { authorizeRequest } from '../../utils/token';
import withAdmin from '../../hocs/withAdmin';
import styles from './CompanyPermission.module.css';

const tableStyle = { boxShadow: 'none' };
const tableOptions = {
  draggable: false,
  headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
  paging: false,
  search: false,
  showTitle: false,
};

class CompanyPermission extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isChanged: false,
      isSaving: false,
      selectedCompanyId: null,
    };
    this.handlePermissionSave = this.handlePermissionSave.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchPermissions(request[0].id);
        this.props.fetchRolePermissions(request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.props.fetchPermissions(company_id);
      this.props.fetchRolePermissions(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetPermissions();
    this.props.resetRolePermissions();
  }

  handleSelect(id) {
    this.setState({ isChanged: false, selectedCompanyId: id });
    this.props.fetchPermissions(id);
    this.props.fetchRolePermissions(id);
  }

  async handlePermissionSave() {
    this.setState({ isSaving: true });
    try {
      await axios.post(
        '/api/role_permission',
        this.props.role_permissions.data,
        authorizeRequest()
      );
      notification.success({
        message: 'Permissions have been saved successfully',
      });
    } catch (err) {
      return notification.error({ message: 'Permissions could not be saved' });
    }
    this.setState({ isChanged: false, isSaving: false });
  }

  renderPermissionTable() {
    const { data, is_fetching } = this.props.role_permissions;
    const getEmptyDataSourceMessage = () => {
      if (
        !this.props.permissions.is_fetching &&
        this.props.permissions.data.length === 0
      ) {
        return (
          <span>
            There are no selected modules for this company. Please contact the
            system administrator
          </span>
        );
      }

      if (!is_fetching && data.length === 0) {
        return (
          <span>
            There are no roles for this company. Please create at least one role
            to give permissions
          </span>
        );
      }
    };
    const getTableData = () => {
      if (this.props.permissions.data.length === 0) {
        return this.props.permissions.data;
      }
      return this.props.permissions.data;
    };
    const tableLocalization = {
      body: { emptyDataSourceMessage: getEmptyDataSourceMessage() },
      header: { actions: '' },
    };
    const columns = [
      {
        title: 'Features',
        headerStyle: { whiteSpace: 'nowrap' },
        cellStyle: { whiteSpace: 'nowrap' },
        render: ({ name, type }) => {
          return <span>{name}</span>;
        },
      },
      ...data.map(({ role_id, role_name, permissions }) => ({
        title: role_name,
        headerStyle: { whiteSpace: 'nowrap' },
        cellStyle: { whiteSpace: 'nowrap' },
        render: ({ id }) => {
          const isChecked = permissions.find(
            permission => permission.id === id
          );
          return (
            <Checkbox
              checked={isChecked}
              value={id}
              onChange={e => {
                this.setState({ isChanged: true });
                if (e.target.checked) {
                  this.props.addRolePermissions(role_id, e.target.value);
                } else {
                  this.props.deleteRolePermissions(role_id, e.target.value);
                }
              }}
            />
          );
        },
      })),
    ];
    return (
      <MaterialTable
        columns={
          this.props.permissions.data.length > 0
            ? columns
            : [{ title: '', cellStyle: { textAlign: 'center' } }]
        }
        data={getTableData()}
        isLoading={is_fetching || this.props.permissions.is_fetching}
        localization={tableLocalization}
        options={tableOptions}
        style={tableStyle}
      />
    );
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length ? (
          <Loader delay={1000} height='100%' tip='' />
        ) : (
          <React.Fragment>
            <CompanyFilterDropdown
              companyList={this.props.companies.data}
              onSelect={this.handleSelect}
            />
            {this.renderPermissionTable()}
            {this.props.permissions.data.length > 0 &&
              this.props.role_permissions.data.length > 0 && (
                <Button
                  className={styles.SaveBtn}
                  disabled={!this.state['isChanged' || 'isSaving']}
                  icon='save'
                  loading={this.state.isSaving}
                  type='primary'
                  onClick={this.handlePermissionSave}
                >
                  Save
                </Button>
              )}
          </React.Fragment>
        )}
      </div>
    );
  }
}

function mapStateToProps({
  companies,
  current_user,
  permissions,
  role_permissions,
}) {
  return {
    companies,
    current_user,
    permissions,
    role_permissions,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    addCompanyRole,
    addRolePermissions,
    changeRoleName,
    deleteCompanyRole,
    deleteRolePermissions,
    fetchCompanyList,
    fetchPermissions,
    fetchRolePermissions,
    resetPermissions,
    resetRolePermissions,
  })(Form.create({ name: 'add-role' })(CompanyPermission))
);
