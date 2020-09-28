import axios from 'axios';
import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Empty, Select, Modal, notification } from 'antd';
import MaterialTable from 'material-table';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import AssignUserModal from '../Modals/AssignUserModal';
import {
  fetchCompanyRoles,
  fetchUserGroupRoles,
  removeUserFromGroup,
  resetCompanyRoles,
} from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import withAdmin from '../../hocs/withAdmin';
import withAuth from '../../hocs/withAuth';
import styles from './UserAssign.module.css';

const { Option } = Select;

class UserAssign extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      isSubmitting: false,
      userGroupToDelete: {},
    };
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
    this.renderRoleColumn = this.renderRoleColumn.bind(this);
    this.columns = [
      {
        title: 'NAME',
        field: 'name',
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

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id)
      this.props.fetchCompanyRoles(this.props.filtered_company_id);
    else this.props.fetchCompanyRoles(company_id);
  }

  componentDidUpdate(prevProps) {
    if (
      this.props.selected_group_level_item.id &&
      prevProps.selected_group_level_item.id !==
        this.props.selected_group_level_item.id
    ) {
      this.props.fetchUserGroupRoles(this.props.selected_group_level_item.id);
    }

    if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
      this.props.fetchCompanyRoles(this.props.filtered_company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetCompanyRoles();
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
        data: { id: this.state.userGroupToDelete.id },
      });
      this.props.removeUserFromGroup(this.state.userGroupToDelete.id);
      this.setState({ isDeleteModalVisible: false, isSubmitting: false });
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

  renderActions() {
    return [
      {
        icon: 'delete',
        iconProps: { color: 'error' },
        tooltip: 'Remove User',
        onClick: (_e, data) => {
          this.handleDeleteModalOpen();
          this.setState({ userGroupToDelete: data });
        },
      },
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add User',
        isFreeAction: true,
        onClick: this.handleAddModalOpen,
      },
    ];
  }

  renderRoleColumn({ group_id, name, role_name, user_id }) {
    return (
      <Select
        className={styles.Input}
        defaultValue={role_name}
        onChange={async value => {
          try {
            await axios.put(
              '/api/user_group_role',
              { user_id, group_id, role_id: value },
              authorizeRequest()
            );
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
  }

  render() {
    return (
      <div className={styles.Container}>
        <CompanyFilter fetching={this.props.is_fetching_users} />
        <GroupLevelDropdownWrapper>
          {this.props.selected_group_level_item.id && (
            <MaterialTable
              actions={this.renderActions()}
              columns={this.columns}
              data={this.props.data}
              isLoading={this.props.is_fetching_user_group_role}
              localization={{
                body: {
                  emptyDataSourceMessage: !this.props
                    .is_fetching_user_group_role &&
                    this.props.data.length === 0 && (
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ),
                },
                header: { actions: '' },
              }}
              options={{
                actionsColumnIndex: -1,
                draggable: false,
                headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
                pageSize: 10,
                pageSizeOptions: [],
                paginationType: 'normal',
                search: true,
                searchFieldAlignment: 'left',
                showTitle: false,
              }}
              style={{ marginBottom: '1em', boxShadow: 'none' }}
            />
          )}
        </GroupLevelDropdownWrapper>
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
          <p>The following user will be removed from the group:</p>
          <h1>{this.state.userGroupToDelete.name}</h1>
          <p>Are you sure you want to remove this user from the group?</p>
        </Modal>
        <AssignUserModal
          visible={this.state.isAddModalVisible}
          onCancel={this.handleAddModalCancel}
        />
      </div>
    );
  }
}

function mapStateToProps({
  company_roles,
  current_user,
  filtered_company_id,
  group_level,
  users,
  user_group_role,
}) {
  return {
    company_roles,
    current_user,
    filtered_company_id,
    data: user_group_role.data.filter(
      data => data.user_id !== current_user.data.id
    ),
    is_fetching_user_group_role: user_group_role.is_fetching,
    is_fetching_users: users.is_fetching,
    selected_group_level_item: group_level.selected_group_level_item,
  };
}

export default compose(
  withAuth,
  withAdmin,
  connect(mapStateToProps, {
    fetchCompanyRoles,
    fetchUserGroupRoles,
    removeUserFromGroup,
    resetCompanyRoles,
  })
)(UserAssign);
