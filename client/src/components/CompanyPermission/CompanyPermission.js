import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import MaterialTable from 'material-table';
import axios from 'axios';
import {
  Button,
  Checkbox,
  Form,
  Input,
  Modal,
  Typography,
  notification,
} from 'antd';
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

const { Title } = Typography;
const addModalOkButtonProps = { icon: 'plus' };
const addModalCancelButtonProps = { icon: 'close' };
const deleteOkButtonProps = { icon: 'delete', type: 'danger' };
const deleteCancelButtonProps = { icon: 'close' };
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
      isSubmitting: false,
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      deletingRoleId: null,
      deletingRoleName: null,
      selectedCompanyId: null,
    };
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleAddModalClose = this.handleAddModalClose.bind(this);
    this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
    this.handleDeleteModalClose = this.handleDeleteModalClose.bind(this);
    this.handleAddRoleFormSubmit = this.handleAddRoleFormSubmit.bind(this);
    this.handlePermissionSave = this.handlePermissionSave.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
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

  handleAddModalOpen() {
    this.setState({ isAddModalVisible: true });
  }

  handleAddModalClose() {
    this.setState({ isAddModalVisible: false });
  }

  handleDeleteModalOpen() {
    this.setState({ isDeleteModalVisible: true });
  }

  handleDeleteModalClose() {
    this.setState({ isDeleteModalVisible: false });
  }

  handleAddRoleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { company_id, is_system_admin } = this.props.current_user.data;
        try {
          const formData = {
            ...value,
            company_id: is_system_admin
              ? this.state.selectedCompanyId
              : company_id,
          };
          await this.props.addCompanyRole(formData);
          this.props.form.resetFields();
          notification.success({ message: 'Role has been added' });
        } catch (err) {
          notification.error({ message: 'Role could not be added' });
        }

        this.setState({
          isSubmitting: false,
          isAddModalVisible: false,
          isChanged: false,
        });
      }
    });
  }

  handleModalOk() {
    this.props.deleteCompanyRole(this.state.deletingRoleId);
    this.handleDeleteModalClose();
    notification.success({
      message: `${this.state.deletingRoleName} has been removed successfully`,
    });
    this.setState({ deletingRoleId: null, deletingRoleName: null });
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

  renderActions() {
    return [
      {
        icon: 'delete',
        iconProps: { color: 'error' },
        tooltip: 'Delete Role',
        onClick: (_e, { role_id, role_name }) => {
          this.setState({
            deletingRoleId: role_id,
            deletingRoleName: role_name,
          });
          this.handleDeleteModalOpen();
        },
      },
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add Role',
        isFreeAction: true,
        onClick: this.handleAddModalOpen,
      },
    ];
  }

  renderPermissionTable() {
    const { data, is_fetching } = this.props.role_permissions;
    const { is_system_admin } = this.props.current_user.data;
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

      if (is_system_admin) {
        return data.filter(
          ({ company_id }) => company_id === this.state.selectedCompanyId
        );
      } else {
        return data;
      }
    };
    const tableLocalization = {
      body: { emptyDataSourceMessage: getEmptyDataSourceMessage() },
      header: { actions: '' },
    };
    const columns = [
      {
        title: 'ROLE',
        field: 'role_name',
        cellStyle: { textAlign: 'center' },
        headerStyle: { textAlign: 'center' },
        filtering: false,
        sorting: false,
        render: ({ role_id, role_name }) => (
          <DebounceInput
            className={`ant-input ${styles.RoleInput}`}
            debounceTimeout={300}
            value={role_name}
            onChange={e => {
              this.setState({ isChanged: true });
              this.props.changeRoleName(role_id, e.target.value);
            }}
          />
        ),
      },
      ...this.props.permissions.data.map(({ id, name }) => ({
        title: name,
        field: 'permissions',
        cellStyle: { textAlign: 'center', width: 180, minWidth: 180 },
        headerStyle: { textAlign: 'center', width: 180, minWidth: 180 },
        filtering: false,
        sorting: false,
        render: ({ permissions, role_id }) => (
          <Checkbox
            checked={permissions.find(permission => permission.id === id)}
            value={id}
            onChange={e => {
              this.setState({ isChanged: true });
              if (e.target.checked)
                this.props.addRolePermissions(role_id, e.target.value, name);
              else this.props.deleteRolePermissions(role_id, e.target.value);
            }}
          />
        ),
      })),
    ];
    return (
      <MaterialTable
        actions={this.props.permissions.data.length > 0 && this.renderActions()}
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

  renderSaveButton() {
    return (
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
        {this.renderPermissionTable()}
        {this.props.permissions.data.length > 0 &&
          this.props.role_permissions.data.length > 0 &&
          this.renderSaveButton()}
        <Modal
          destroyOnClose
          title='Add Role'
          visible={this.state.isAddModalVisible}
          okButtonProps={addModalOkButtonProps}
          cancelButtonProps={addModalCancelButtonProps}
          okText='Add'
          cancelText='Close'
          onCancel={this.handleAddModalClose}
          onOk={this.handleAddRoleFormSubmit}
        >
          <Form.Item label='Role Name'>
            {this.props.form.getFieldDecorator('role', {
              rules: [{ required: true, message: 'Role is required' }],
            })(
              <Input
                autoFocus
                autoComplete='off'
                className={styles.Input}
                placeholder='Enter a role name'
              />
            )}
          </Form.Item>
        </Modal>
        <Modal
          title='Delete Role'
          okText='Yes'
          onCancel={this.handleDeleteModalClose}
          onOk={this.handleModalOk}
          okButtonProps={deleteOkButtonProps}
          cancelButtonProps={deleteCancelButtonProps}
          visible={this.state.isDeleteModalVisible}
        >
          <Title level={4}>{this.state.deletingRoleName}</Title>
          <Typography>Are you sure you want to delete this role?</Typography>
        </Modal>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div className={styles.Container}>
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
