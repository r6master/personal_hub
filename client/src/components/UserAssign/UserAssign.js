import axios from 'axios';
import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Empty, Select, Modal, notification } from 'antd';
import MaterialTable from 'material-table';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import AssignUserModal from '../Modals/AssignUserModal';
import { fetchCompanyRoles, fetchUserGroupRoles, removeUserFromGroup } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import requireAuth from '../../utils/requireAuth';
import styles from './UserAssign.module.css';

const { Option } = Select;

const localization = {
  body: { emptyDataSourceMessage: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> },
  header: { actions: '' }
};
const style = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' }
};
const cancelButtonProps = { icon: 'close' };

class UserAssign extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      isSubmitting: false,
      userGroupToDelete: {}
    };
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) this.props.fetchCompanyRoles(this.props.filtered_company);
    else this.props.fetchCompanyRoles(company_id);
  }

  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (prevProps.group_level.selected_group_level_item.id !== selected_group_level_item.id) {
      this.props.fetchUserGroupRoles(selected_group_level_item.id);
    }

    if (prevProps.filtered_company !== this.props.filtered_company) {
      this.props.fetchCompanyRoles(this.props.filtered_company);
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
      await axios.delete('/api/user_group_role', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: this.state.userGroupToDelete.id } });
      this.props.removeUserFromGroup(this.state.userGroupToDelete.id);
      this.setState({ isDeleteModalVisible: false, isSubmitting: false });
      notification.success({ message: 'User has been removed from the group' });
    } catch (err) {
      this.setState({ isSubmitting: false });
      notification.error({ message: 'User could not be removed from the group' });
    }
  }

  handleDeleteModalCancel() {
    this.setState({ isDeleteModalVisible: false });
  }

  renderRoleDropdownItem() {
    return this.props.company_roles.data.map(({ id, name }) => <Option value={id} key={name}>{name}</Option>);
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
        }
      },
      {
        icon: 'add',
        iconProps: { style: { color: '#1890ff' } },
        tooltip: 'Add User',
        isFreeAction: true,
        onClick: this.handleAddModalOpen
      }
    ];
  }

  render() {
    const { selected_group_level_item } = this.props.group_level;
    const columns = [
      {
        title: 'NAME',
        field: 'name'
      },
      {
        title: 'EMAIL',
        field: 'email',
        searchable: false
      },
      {
        title: 'ROLE',
        searchable: false,
        render: ({ group_id, name, role_name, user_id }) => (
          <Select
            defaultValue={role_name}
            className={styles.Input}
            onChange={async value => {
              try {
                await axios.put('/api/user_group_role', { user_id, group_id, role_id: value }, authorizeRequest());
                notification.success({ message: `Successfully changed ${name}'s role` });
              } catch (err) {
                notification.error({ message: 'User role could not be updated' });
              }
            }}
          >
            {this.renderRoleDropdownItem()}
          </Select>
        )
      }
    ];

    return (
      <div className={styles.Container}>
        <CompanyFilter fetching={this.props.users.is_fetching} />
        <GroupLevelDropdownWrapper>
          {selected_group_level_item.id && (
            <MaterialTable
              actions={this.renderActions()}
              columns={columns}
              data={this.props.data}
              isLoading={this.props.is_fetching}
              localization={localization}
              options={{
                actionsColumnIndex: -1,
                draggable: false,
                headerStyle: style.header,
                minBodyHeight: '50vh',
                maxBodyHeight: '50vh',
                pageSize: 10,
                pageSizeOptions: [],
                paginationType: 'normal',
                search: true,
                searchFieldAlignment: 'left',
                showTitle: false
              }}
              style={style.table}
            />
          )}
        </GroupLevelDropdownWrapper>
        <Modal
          onOk={this.handleDeleteModalOk}
          onCancel={this.handleDeleteModalCancel}
          okButtonProps={{ icon: 'delete', loading: this.state.isSubmitting, type: 'danger' }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={cancelButtonProps}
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

function mapStateToProps({ company_roles, current_user, filtered_company, group_level, users, user_group_role }) {
  return {
    company_roles,
    current_user,
    filtered_company,
    group_level,
    users,
    data: user_group_role.data.filter(data => data.user_id !== current_user.data.id),
    is_fetching: user_group_role.is_fetching,
  };
};

export default compose(requireAuth, requireAdmin, connect(mapStateToProps, { fetchCompanyRoles, fetchUserGroupRoles, removeUserFromGroup }))(UserAssign);