import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  Avatar,
  Empty,
  Icon,
  Modal,
  Tooltip,
  Typography,
  notification,
} from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem } from '@material-ui/core';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import {
  fetchCompanyList,
  fetchUsersList,
  removeUser,
  resetUsersList,
  updateIsCompanyAdmin,
} from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import withAdmin from '../../hocs/withAdmin';
import styles from './UserList.module.css';
import InviteUserModal from '../Modals/InviteUserModal';

const { Title } = Typography;

const columns = [
  {
    title: 'NAME',
    field: 'name',
    render: ({ name, profile_url, is_company_admin }) => {
      const firstName = name.split(' ')[0];
      const lastName = name.split(' ')[1];
      return (
        <React.Fragment>
          <Avatar
            className={styles.UserAvatar}
            src={`/${profile_url}`}
            size={30}
          >
            {firstName[0].toUpperCase()}
            {lastName[0].toUpperCase()}
          </Avatar>
          <span>
            {name}{' '}
            {is_company_admin && (
              <Tooltip title='This user is a company admin'>
                <Icon className={styles.CrownIcon} type='crown' />
              </Tooltip>
            )}
          </span>
        </React.Fragment>
      );
    },
  },
  {
    title: 'EMAIL',
    field: 'email',
    searchable: false,
  },
];
const tableStyle = { marginBottom: '1em', boxShadow: 'none' };

class UserList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      anchorEl: null,
      email: '',
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      isResetPasswordModalVisible: false,
      isCompanyAdminModalVisible: false,
      isDeleting: false,
      isSending: false,
      isUpdatingCompanyAdmin: false,
      isSubmitting: false,
      selectedCompanyId: null,
      selectedUserData: {},
      selectedRow: null,
    };
    this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
    this.handleResetPasswordModalOpen = this.handleResetPasswordModalOpen.bind(
      this
    );
    this.handleResetPasswordModalCancel = this.handleResetPasswordModalCancel.bind(
      this
    );
    this.handleResetPasswordModalOk = this.handleResetPasswordModalOk.bind(
      this
    );
    this.handleCompanyAdminModalOpen = this.handleCompanyAdminModalOpen.bind(
      this
    );
    this.handleCompanyAdminModalClose = this.handleCompanyAdminModalClose.bind(
      this
    );
    this.handleCompanyAdminModalOk = this.handleCompanyAdminModalOk.bind(this);
    this.handleMenuOpen = this.handleMenuOpen.bind(this);
    this.handleMenuClose = this.handleMenuClose.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
    this.onUserDetail = this.onUserDetail.bind(this);
    this.onCompanyAdmin = this.onCompanyAdmin.bind(this);
    this.onResetPassword = this.onResetPassword.bind(this);
    this.onRemoveUser = this.onRemoveUser.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchUsersList(request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.props.fetchUsersList(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetUsersList();
  }

  handleSelect(id) {
    this.props.fetchUsersList(id);
    this.setState({ selectedRow: null, selectedCompanyId: id });
  }

  handleDeleteModalOpen() {
    this.setState({ isDeleteModalVisible: true });
  }

  handleResetPasswordModalOpen() {
    this.setState({ isResetPasswordModalVisible: true });
  }

  handleCompanyAdminModalOpen() {
    this.setState({ isCompanyAdminModalVisible: true });
  }

  handleCompanyAdminModalClose() {
    this.setState({ isCompanyAdminModalVisible: false });
  }

  async handleDeleteModalOk() {
    this.setState({ isDeleting: true });
    try {
      await axios.delete('/api/user', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: this.state.selectedUserData.id },
      });
      this.props.removeUser(this.state.selectedUserData.id);
      notification.success({
        message: 'User has been removed from the company',
      });
    } catch (err) {
      notification.error({
        message: 'User could not be removed from the company',
      });
    }
    this.handleDeleteModalCancel();
    this.setState({ isDeleting: false });
  }

  async handleResetPasswordModalOk() {
    this.setState({ isSending: true });
    const { email, name } = this.state.selectedUserData;
    const first_name = name.split(' ')[0];
    await axios.post('/api/reset_password', {
      email,
      first_name,
    });
    this.setState({ isSending: false });
    this.handleResetPasswordModalCancel();
    return notification.success({
      message: 'Password reset email has been sent',
    });
  }

  async handleCompanyAdminModalOk() {
    const url = this.state.selectedUserData.is_company_admin
      ? '/api/revoke_company_admin'
      : '/api/set_company_admin';
    const isCompanyAdmin = this.state.selectedUserData.is_company_admin
      ? false
      : true;
    const errorMsg = this.state.selectedUserData.is_company_admin
      ? `There was an error trying to revoke this user's company admin role`
      : 'User could not be set as company admin';
    this.setState({ isUpdatingCompanyAdmin: true });
    try {
      const request = await axios.put(
        url,
        { id: this.state.selectedUserData.id },
        authorizeRequest()
      );
      this.props.updateIsCompanyAdmin({
        is_company_admin: isCompanyAdmin,
        id: this.state.selectedUserData.id,
      });
      notification.success({ message: request.data.message });
    } catch (err) {
      notification.error({ message: errorMsg });
    }
    this.handleCompanyAdminModalClose();
    this.setState({ isUpdatingCompanyAdmin: false });
  }

  handleDeleteModalCancel() {
    this.setState({ isDeleteModalVisible: false });
  }

  handleAddModalCancel() {
    this.setState({ isAddModalVisible: false });
  }

  handleResetPasswordModalCancel() {
    this.setState({ isResetPasswordModalVisible: false });
  }

  handleMenuOpen(e, data) {
    this.setState({ anchorEl: e.currentTarget, selectedUserData: data });
  }

  handleMenuClose() {
    this.setState({ anchorEl: null });
  }

  handleRowStyle(rowData) {
    return {
      backgroundColor:
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '#e6f7ff'
          : '#ffffff',
      borderLeft:
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '0.3em solid #1890ff'
          : 'none',
    };
  }

  handleRowClick(_e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      this.setState({ selectedRow: data.tableData.id });
    }
  }

  onUserDetail() {
    this.handleMenuClose();
    this.props.history.push(`/user/${this.state.selectedUserData.id}`);
  }

  onCompanyAdmin() {
    this.handleCompanyAdminModalOpen();
    this.handleMenuClose();
  }

  onResetPassword() {
    this.handleResetPasswordModalOpen();
    this.handleMenuClose();
  }

  onRemoveUser() {
    this.handleDeleteModalOpen();
    this.handleMenuClose();
  }

  getTableOptions() {
    return {
      actionsColumnIndex: -1,
      draggable: false,
      debounceInterval: 500,
      headerStyle: {
        backgroundColor: '#1890ff',
        color: '#ffffff',
        maxWidth: 120,
        minWidth: 120,
      },
      pageSize: 10,
      pageSizeOptions: [],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  getTableLocalization() {
    return {
      body: {
        emptyDataSourceMessage: !this.props.is_fetching_users &&
          this.props.users.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ),
      },
      header: { actions: '' },
    };
  }

  renderActions() {
    return [
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add User',
        isFreeAction: true,
        onClick: () => this.setState({ isAddModalVisible: true }),
      },
      rowData => {
        if (rowData.tableData.id === this.state.selectedRow) {
          return {
            icon: 'more_vert',
            iconProps: { color: 'action' },
            tooltip: 'More',
            onClick: (e, data) => this.handleMenuOpen(e, data),
          };
        }
      },
    ];
  }

  renderLoader() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderCompanyAdminMenu() {
    return (
      <MenuItem onClick={this.onCompanyAdmin}>
        {this.state.selectedUserData.is_company_admin
          ? 'Revoke company admin'
          : 'Set as company admin'}
      </MenuItem>
    );
  }

  renderContent() {
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          fetching={this.props.is_fetching_users}
          onSelect={this.handleSelect}
        />
        <MaterialTable
          actions={this.renderActions()}
          columns={columns}
          data={this.props.users}
          isLoading={this.props.is_fetching_users}
          localization={this.getTableLocalization()}
          options={this.getTableOptions()}
          style={tableStyle}
          onRowClick={this.handleRowClick}
        />
        <Modal
          title={
            this.state.selectedUserData.is_company_admin
              ? 'Revoke Company Admin Role'
              : 'Set As Company Admin'
          }
          onOk={this.handleCompanyAdminModalOk}
          onCancel={this.handleCompanyAdminModalClose}
          okButtonProps={{
            icon: 'check',
            loading: this.state.isUpdatingCompanyAdmin,
            type: this.state.selectedUserData.is_company_admin
              ? 'danger'
              : 'primary',
          }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          visible={this.state.isCompanyAdminModalVisible}
        >
          <Title level={4}>{this.state.selectedUserData.name}</Title>
          {this.state.selectedUserData.is_company_admin ? (
            <Typography>
              Are you sure you want to revoke the following user from company
              admin?
            </Typography>
          ) : (
            <Typography>
              Are you sure you want to set the following user as company admin?
            </Typography>
          )}
        </Modal>
        <Modal
          title='Remove User'
          onOk={this.handleDeleteModalOk}
          onCancel={this.handleDeleteModalCancel}
          okButtonProps={{
            icon: 'delete',
            loading: this.state.isDeleting,
            type: 'danger',
          }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          visible={this.state.isDeleteModalVisible}
        >
          <Title level={4}>{this.state.selectedUserData.name}</Title>
          <Typography>
            Are you sure you want to remove this user from the company?
          </Typography>
        </Modal>
        <Modal
          title='Reset Password'
          onOk={this.handleResetPasswordModalOk}
          onCancel={this.handleResetPasswordModalCancel}
          okButtonProps={{
            icon: 'mail',
            loading: this.state.isSending,
          }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          visible={this.state.isResetPasswordModalVisible}
        >
          <Title level={4}>{this.state.selectedUserData.name}</Title>
          <Typography>
            Do you want to send password reset email to the following user?
          </Typography>
        </Modal>
        <InviteUserModal
          onCancel={this.handleAddModalCancel}
          selectedCompanyId={this.state.selectedCompanyId}
          visible={this.state.isAddModalVisible}
        />
        <Menu
          keepMounted
          anchorEl={this.state.anchorEl}
          open={Boolean(this.state.anchorEl)}
          onClose={this.handleMenuClose}
        >
          <MenuItem onClick={this.onUserDetail}>Detail</MenuItem>
          {this.props.current_user.data.is_system_admin &&
            this.renderCompanyAdminMenu()}
          <MenuItem onClick={this.onResetPassword}>Reset password</MenuItem>
          <MenuItem className={styles.WarningText} onClick={this.onRemoveUser}>
            Remove user
          </MenuItem>
        </Menu>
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

function mapStateToProps({ companies, current_user, users }) {
  return {
    companies,
    current_user,
    is_fetching_users: users.is_fetching,
    users: users.data.filter(
      user => user.id !== current_user.data.id && !user.is_system_admin
    ),
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    fetchCompanyList,
    fetchUsersList,
    removeUser,
    resetUsersList,
    updateIsCompanyAdmin,
  })(UserList)
);
