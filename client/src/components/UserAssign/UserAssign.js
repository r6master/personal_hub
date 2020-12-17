import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Empty, Select, Modal, Typography, notification } from 'antd';
import { Menu, MenuItem } from '@material-ui/core';
import MaterialTable from 'material-table';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import GroupLevelDropdown from '../GroupLevelDropdown';
import AssignUserModal from '../Modals/AssignUserModal';
import {
  changeUserRole,
  fetchCompanyList,
  fetchCompanyGroup,
  fetchCompanyRoles,
  fetchGroupLevelData,
  fetchUserGroupRoles,
  removeUserFromGroup,
  resetCompanyRoles,
  resetGroupLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem,
} from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import withAdmin from '../../hocs/withAdmin';
import styles from './UserAssign.module.css';

const { Option } = Select;
const { Title } = Typography;

class UserAssign extends Component {
  constructor(props) {
    super(props);
    this.state = {
      anchorEl: null,
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      isSubmitting: false,
      selectedCompanyId: null,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
      selectedRow: null,
      selectedUserData: {},
    };
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
    this.handleCompanyFilterDropdownSelect = this.handleCompanyFilterDropdownSelect.bind(
      this
    );
    this.handleGroupDropdownSelect = this.handleGroupDropdownSelect.bind(this);
    this.handleMenuOpen = this.handleMenuOpen.bind(this);
    this.handleMenuClose = this.handleMenuClose.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleUserDetail = this.handleUserDetail.bind(this);
    this.handleRemoveUser = this.handleRemoveUser.bind(this);
    this.renderRoleColumn = this.renderRoleColumn.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchCompanyRoles(request[0].id);
        this.props.fetchCompanyGroup(request[0].id);
        this.props.fetchGroupLevelData(1, request[0].id);
      }
    } else {
      this.props.fetchCompanyRoles(company_id);
      this.props.fetchCompanyGroup(company_id);
      this.props.fetchGroupLevelData(1, company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetCompanyRoles();
    this.props.resetSelectedGroupLevelItem();
  }

  handleCompanyFilterDropdownSelect(id) {
    this.props.resetGroupLevelData([1, 2, 3, 4]);
    this.props.resetSelectedGroupLevelItem();
    this.props.fetchCompanyRoles(id);
    this.props.fetchCompanyGroup(id);
    this.props.fetchGroupLevelData(1, id);
    this.setState({
      selectedCompanyId: id,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
      selectedRow: null,
      selectedUserData: {},
    });
  }

  handleGroupDropdownSelect(id, level, item) {
    this.setState({
      [`selectedGroupLevel${level}Item`]: item,
      selectedRow: null,
      selectedUserData: {},
    });
    this.props.setGroupLevelItem({ ...item });
    this.props.fetchUserGroupRoles(id);
    if (level === 1) {
      this.setState({
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
      this.props.fetchGroupLevelData(
        level,
        this.props.current_user.data.is_system_admin
          ? this.state.selectedCompanyId
          : this.props.current_user.data.company_id
      );
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetGroupLevelData([3, 4]);
    } else if (level === 2) {
      this.setState({
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetGroupLevelData([4]);
    } else if (level === 3) {
      this.setState({ selectedGroupLevel4Item: null });
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
    } else {
      return;
    }
  }

  handleAddModalOpen() {
    this.setState({ isAddModalVisible: true });
  }

  handleAddModalCancel() {
    this.setState({ isAddModalVisible: false });
  }

  handleDeleteModalOpen() {
    this.setState({ isDeleteModalVisible: true });
  }

  async handleDeleteModalOk() {
    try {
      this.setState({ isSubmitting: true });
      await axios.delete('/api/user_group_role', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: this.state.selectedUserData.id },
      });
      this.props.removeUserFromGroup(this.state.selectedUserData.id);
      this.setState({
        isDeleteModalVisible: false,
        isSubmitting: false,
        selectedRow: null,
        selectedUserData: {},
      });
      notification.success({ message: 'User has been removed from the group' });
    } catch (err) {
      this.setState({ isSubmitting: false });
      notification.error({
        message: 'User could not be removed from the group',
      });
    }
  }

  handleDeleteModalCancel() {
    this.setState({ isDeleteModalVisible: false });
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

  handleMenuOpen(e, data) {
    this.setState({ anchorEl: e.currentTarget, selectedUserData: data });
  }

  handleMenuClose() {
    this.setState({ anchorEl: null });
  }

  handleUserDetail() {
    this.handleMenuClose();
    this.props.history.push(`/user/${this.state.selectedUserData.user_id}`);
  }

  handleRemoveUser() {
    this.handleMenuClose();
    this.handleDeleteModalOpen();
  }

  renderActions() {
    return [
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add User',
        isFreeAction: true,
        onClick: this.handleAddModalOpen,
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

  renderTable() {
    return (
      <MaterialTable
        actions={this.renderActions()}
        columns={this.getTableColumns()}
        data={this.props.data}
        isLoading={this.props.is_fetching_user_group_role}
        localization={{
          body: {
            emptyDataSourceMessage: !this.props.is_fetching_user_group_role &&
              this.props.data.length === 0 && (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ),
          },
          header: { actions: '' },
        }}
        options={{
          actionsColumnIndex: -1,
          draggable: false,
          emptyRowsWhenPaging: false,
          headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
          maxBodyHeight: '45vh',
          minBodyHeight: '45vh',
          pageSize: 10,
          pageSizeOptions: [5, 10, 25],
          paginationType: 'normal',
          rowStyle: this.handleRowStyle,
          search: true,
          searchFieldAlignment: 'left',
          showTitle: false,
        }}
        onRowClick={this.handleRowClick}
        style={{ marginBottom: '1em', boxShadow: 'none' }}
      />
    );
  }

  renderContent() {
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          fetching={this.props.is_fetching_users}
          onSelect={this.handleCompanyFilterDropdownSelect}
        />
        <GroupLevelDropdown
          companyGroup={this.props.company_group}
          groupLevel={this.props.group_level}
          onSelect={this.handleGroupDropdownSelect}
          selectedGroupLevelItem={
            this.props.group_level.selected_group_level_item
          }
          selectedGroupLevel1Item={this.state.selectedGroupLevel1Item}
          selectedGroupLevel2Item={this.state.selectedGroupLevel2Item}
          selectedGroupLevel3Item={this.state.selectedGroupLevel3Item}
          selectedGroupLevel4Item={this.state.selectedGroupLevel4Item}
        />
        {this.props.group_level.selected_group_level_item.id &&
          this.renderTable()}
        <Modal
          onOk={this.handleDeleteModalOk}
          onCancel={this.handleDeleteModalCancel}
          okButtonProps={{
            icon: 'delete',
            loading: this.state.isSubmitting,
            type: 'danger',
          }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          title='Remove User'
          visible={this.state.isDeleteModalVisible}
        >
          <Title level={4}>{this.state.selectedUserData.name}</Title>
          <Typography>
            Are you sure you want to remove this user from the group?
          </Typography>
        </Modal>
        <AssignUserModal
          visible={this.state.isAddModalVisible}
          onCancel={this.handleAddModalCancel}
        />
        <Menu
          keepMounted
          anchorEl={this.state.anchorEl}
          open={Boolean(this.state.anchorEl)}
          onClose={this.handleMenuClose}
        >
          <MenuItem onClick={this.handleUserDetail}>Detail</MenuItem>
          <MenuItem
            className={styles.WarningText}
            onClick={this.handleRemoveUser}
          >
            Remove user
          </MenuItem>
        </Menu>
      </React.Fragment>
    );
  }

  renderRoleColumn({ group_id, name, role_name, user_id, tableData }) {
    if (tableData.id === this.state.selectedRow) {
      return (
        <Select
          className={styles.Input}
          defaultValue={role_name}
          onChange={async (value, option) => {
            try {
              await axios.put(
                '/api/user_group_role',
                { user_id, group_id, role_id: value },
                authorizeRequest()
              );
              this.props.changeUserRole(user_id, group_id, option.key);
              notification.success({
                message: `Successfully changed ${name}'s role`,
              });
            } catch (err) {
              notification.error({ message: 'User role could not be updated' });
            }
          }}
        >
          {this.props.company_roles.data.map(({ id, name }) => (
            <Option value={id} key={name}>
              {name}
            </Option>
          ))}
        </Select>
      );
    } else {
      return <span>{role_name}</span>;
    }
  }

  getTableColumns() {
    return [
      {
        title: 'NAME',
        field: 'name',
        cellStyle: {
          height: '65px',
        },
      },
      {
        title: 'EMAIL',
        field: 'email',
        searchable: false,
      },
      {
        title: 'ROLE',
        searchable: false,
        render: this.renderRoleColumn,
      },
    ];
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
  company_group,
  company_roles,
  current_user,
  group_level,
  users,
  user_group_role,
}) {
  return {
    companies,
    company_group,
    company_roles,
    current_user,
    group_level,
    data: user_group_role.data.filter(
      data => data.user_id !== current_user.data.id
    ),
    is_fetching_user_group_role: user_group_role.is_fetching,
    is_fetching_users: users.is_fetching,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    changeUserRole,
    fetchCompanyList,
    fetchCompanyGroup,
    fetchCompanyRoles,
    fetchGroupLevelData,
    fetchUserGroupRoles,
    removeUserFromGroup,
    resetCompanyRoles,
    resetGroupLevelData,
    resetSelectedGroupLevelItem,
    setGroupLevelItem,
  })(UserAssign)
);
