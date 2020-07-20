import axios from 'axios';
import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Empty, Select, Form, Modal, message } from 'antd';
import MaterialTable from 'material-table';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import { addUserToGroup, fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList, removeUserFromGroup } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import requireAuth from '../../utils/requireAuth';
import styles from './UserAssign.module.css';

const { Option } = Select;

const style = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' }
};

class UserAssign extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isAddModalVisible: false,
      isDeleteModalVisible: false,
      email: '',
      userGroupToDelete: {}
    };
    this.handleAddModalOpen = this.handleAddModalOpen.bind(this);
    this.handleAddModalCancel = this.handleAddModalCancel.bind(this);
    this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
    this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
    this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
    this.handleAddUser = this.handleAddUser.bind(this);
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
      await axios.delete('/api/user_group_role', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: this.state.userGroupToDelete.id } });
      this.props.removeUserFromGroup(this.state.userGroupToDelete.id);
      this.setState({ isDeleteModalVisible: false });
      message.success('User has been removed from the group');
    } catch (err) {
      message.error('Unexpected error! User could not be removed from the group');
    }
  }

  async handleAddUser() {
    try {
      const formData = {
        email: this.state.email,
        group_id: this.props.group_level.selected_group_level_item.id,
        role_id: this.props.company_roles.data.find(({ is_default_role }) => is_default_role).id
      };
      const request = await axios.post('/api/user_group_role', formData, authorizeRequest());
      if (request.data.message) return message.error('User with that email is not found');
      this.props.addUserToGroup(request.data);
      this.handleAddModalCancel();
      this.setState({ email: '' });
      return message.success('User has been successfully added to the group');
    } catch (err) {
      return message.error('Unexpected error! User could not be added to the group');
    }
  }

  handleDeleteModalCancel() {
    this.setState({ isDeleteModalVisible: false });
  }

  renderRoleDropdownItem() {
    return this.props.company_roles.data.map(({ id, name }) => <Option value={id} key={name}>{name}</Option>);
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
                message.success(`Successfully changed ${name}'s role`);
              } catch (err) {
                message.error('Unexpected error! User role could not be changed');
              }
            }}
          >
            {this.renderRoleDropdownItem()}
          </Select>
        )
      }
    ];

    return (
      <>
        {this.props.current_user.data.is_system_admin && (
          <>
            <Form.Item label='Company'>
              <CompanyFilter fetching={this.props.users.is_fetching} />
            </Form.Item>
          </>
        )}
        <GroupLevelDropdownWrapper>
          {selected_group_level_item.id && (
            <MaterialTable
              actions={[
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
              ]}
              columns={columns}
              data={this.props.user_group_role.data}
              isLoading={this.props.user_group_role.is_fetching}
              localization={{
                body: { emptyDataSourceMessage: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> },
                header: { actions: '' }
              }}
              options={{
                actionsColumnIndex: -1,
                draggable: false,
                headerStyle: style.header,
                minBodyHeight: '50vh',
                maxBodyHeight: '50vh',
                pageSize: 10,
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
          okButtonProps={{ icon: 'delete', type: 'danger' }}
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
        <Modal
          destroyOnClose
          cancelText='No'
          footer={null}
          onCancel={this.handleAddModalCancel}
          okText='Yes'
          title='Add User'
          visible={this.state.isAddModalVisible}
        >
          <div>
            <DebounceInput
              autoFocus
              className={`ant-input ${styles.EmailInput}`}
              debounceTimeout={300}
              placeholder='Enter email'
              onChange={e => this.setState({ email: e.target.value })}
              value={this.state.email}
            />
            <Button
              icon='plus'
              onClick={this.handleAddUser}
              type='primary'
            >
              Add
            </Button>
          </div>
        </Modal>
      </>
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
    user_group_role
  };
};

export default compose(
  requireAuth,
  requireAdmin,
  connect(mapStateToProps, { addUserToGroup, fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList, removeUserFromGroup })
)(UserAssign);