import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Empty, Select, Modal, notification } from 'antd';
import MaterialTable from 'material-table';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import AssignUserModal from '../Modals/AssignUserModal';
import {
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

class UserAssign extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      isSubmitting: false,
      selectedCompanyId: null,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
      userGroupToDelete: {},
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

  // componentDidUpdate(prevProps) {
  //   if (
  //     this.props.selected_group_level_item.id &&
  //     prevProps.selected_group_level_item.id !==
  //       this.props.selected_group_level_item.id
  //   ) {
  //     this.props.fetchUserGroupRoles(this.props.selected_group_level_item.id);
  //   }

  //   if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
  //     this.props.fetchCompanyRoles(this.props.filtered_company_id);
  //   }
  // }

  componentWillUnmount() {
    this.props.resetCompanyRoles();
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
    });
  }

  handleGroupDropdownSelect(id, level, item) {
    this.setState({ [`selectedGroupLevel${level}Item`]: item });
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
        <GroupLevelDropdownWrapper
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
        >
          {this.props.group_level.selected_group_level_item.id &&
            this.renderTable()}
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
      </React.Fragment>
    );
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

  getTableColumns() {
    return [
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
