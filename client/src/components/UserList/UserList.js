import axios from 'axios';
import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Empty, Modal, notification } from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem } from '@material-ui/core';
import CompanyFilter from '../CompanyFilter';
import {
  fetchCompanyRoles,
  fetchUserGroupRoles,
  fetchUsersList,
  removeUser,
} from '../../actions';
import { fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import requireAuth from '../../utils/requireAuth';
import styles from './UserList.module.css';
import InviteUserModal from '../Modals/InviteUserModal';

const columns = [
  {
    title: 'NAME',
    field: 'name',
  },
  {
    title: 'EMAIL',
    field: 'email',
    searchable: false,
  },
];

class UserList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      anchorEl: null,
      email: '',
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      isDeleting: false,
      isSubmitting: false,
      selectedUserData: {},
      selectedRow: null,
      userToDelete: {},
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleMenuOpen = this.handleMenuOpen.bind(this);
    this.handleMenuClose = this.handleMenuClose.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.localization = {
      body: {
        emptyDataSourceMessage: !this.props.is_fetching_users &&
          this.props.users.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ),
      },
      header: { actions: '' },
    };
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id)
      this.props.fetchUsersList(this.props.filtered_company_id);
    else this.props.fetchUsersList(company_id);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
      this.props.fetchUsersList(this.props.filtered_company_id);
      this.setState({ selectedRow: null });
    }
  }

  handleModalOpen() {
    this.setState({ isDeleteModalVisible: true });
  }

  async handleDeleteModalOk() {
    this.setState({ isDeleting: true });
    try {
      await axios.delete('/api/user', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: this.state.userToDelete.id },
      });
      this.props.removeUser(this.state.userToDelete.id);
      this.setState({ isDeleteModalVisible: false });
      notification.success({
        message: 'User has been removed from the company',
      });
    } catch (err) {
      notification.error({
        message: 'User could not be removed from the company',
      });
    }
    this.setState({ isDeleting: false });
  }

  handleDeleteModalCancel() {
    this.setState({ isDeleteModalVisible: false });
  }

  handleAddModalCancel() {
    this.setState({ isAddModalVisible: false });
  }

  handleInputChange(e) {
    this.setState({ email: e.target.value });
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

  renderActions() {
    return [
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add User',
        isFreeAction: true,
        onClick: () => this.setState({ isAddModalVisible: true }),
      },
      (rowData) => {
        if (rowData.tableData.id === this.state.selectedRow) {
          return {
            icon: 'more_vert',
            iconProps: { color: 'action' },
            tooltip: 'More',
            onClick: (e, data) => this.handleMenuOpen(e, data),
          };
        }
      },
      (rowData) => {
        if (rowData.tableData.id === this.state.selectedRow) {
          return {
            icon: 'delete',
            iconProps: { color: 'error' },
            tooltip: 'Remove User',
            onClick: (_e, data) => {
              this.handleModalOpen();
              this.setState({ userToDelete: data });
            },
          };
        }
      },
    ];
  }

  render() {
    return (
      <div className={styles.Container}>
        <CompanyFilter fetching={this.props.is_fetching_users} />
        <MaterialTable
          actions={this.renderActions()}
          columns={columns}
          data={this.props.users}
          isLoading={this.props.is_fetching_users}
          localization={this.localization}
          options={{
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
          }}
          style={{ marginBottom: '1em', boxShadow: 'none' }}
          onRowClick={this.handleRowClick}
        />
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
          <p>The following user will be removed from the company:</p>
          <h1>{this.state.userToDelete.name}</h1>
          <p>Are you sure you want to remove this user from the company?</p>
        </Modal>
        <InviteUserModal
          visible={this.state.isAddModalVisible}
          onCancel={this.handleAddModalCancel}
        />
        <Menu
          keepMounted
          anchorEl={this.state.anchorEl}
          open={Boolean(this.state.anchorEl)}
          onClose={this.handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              this.handleMenuClose();
              this.props.history.push(
                `/user/${this.state.selectedUserData.id}`
              );
            }}
          >
            Detail
          </MenuItem>
          <MenuItem
            onClick={() => {
              console.log(this.state.selectedUserData);
              this.handleMenuClose();
            }}
          >
            Reset password
          </MenuItem>
        </Menu>
      </div>
    );
  }
}

function mapStateToProps({ current_user, filtered_company_id, users }) {
  return {
    filtered_company_id,
    is_fetching_users: users.is_fetching,
    users: users.data.filter((user) => user.id !== current_user.data.id),
  };
}

export default compose(
  requireAuth,
  requireAdmin,
  connect(mapStateToProps, {
    fetchCompanyRoles,
    fetchUserGroupRoles,
    fetchUsersList,
    removeUser,
  })
)(UserList);
