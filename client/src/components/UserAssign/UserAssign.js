import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Select, Form, Modal, Table, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList, removeUserFromGroup } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import styles from './UserAssign.module.css';

const { Option } = Select;

class UserAssign extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false,
      userGroupToDelete: {}
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
    this.handleModalCancel = this.handleModalCancel.bind(this);
  }

  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (selected_group_level_item.id && prevProps.group_level.selected_group_level_item.id !== selected_group_level_item.id) {
      this.props.fetchUserGroupRoles(selected_group_level_item.id);
    }

    if (prevProps.filtered_company !== this.props.filtered_company) {
      this.props.fetchCompanyRoles(this.props.filtered_company);
    }
  }

  handleModalOpen() {
    this.setState({ isVisible: true });
  }

  async handleModalOk() {
    try {
      await axios.delete('/api/user_group_role', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: this.state.userGroupToDelete.id } });
      this.props.removeUserFromGroup(this.state.userGroupToDelete.id);
      this.setState({ isVisible: false });
      message.success('User has been removed from the group');
    } catch (err) {
      message.error('Unexpected error! User could not be removed from the group');
    }
  }

  handleModalCancel() {
    this.setState({ isVisible: false });
  }

  renderRoleDropdownItem() {
    return this.props.company_roles.data.map(({ id, name }) => <Option value={id} key={name}>{name}</Option>);
  }

  render() {
    const { selected_group_level_item } = this.props.group_level;
    const columns = [
      {
        title: 'NAME',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'EMAIL',
        dataIndex: 'email',
        key: 'email',
      },
      {
        title: 'ROLE',
        key: 'role_name',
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
      },
      {
        title: '',
        key: 'action',
        render: (_text, data) => (
          <Button
            ghost
            icon='minus'
            size='small'
            shape='circle'
            type='danger'
            onClick={() => {
              this.handleModalOpen();
              this.setState({ userGroupToDelete: data });
            }}
          />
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
            <Table
              columns={columns}
              dataSource={this.props.user_group_role.data}
              loading={{
                indicator: <Icon type='loading' />,
                spinning: this.props.user_group_role.is_fetching
              }}
              rowKey={({ id }) => id}
            />
          )}
        </GroupLevelDropdownWrapper>
        <Modal
          onOk={this.handleModalOk}
          onCancel={this.handleModalCancel}
          okText='Yes'
          cancelText='No'
          title='Remove User'
          visible={this.state.isVisible}
        >
          <p>The following user will be removed from the company</p>
          <h1>{this.state.userGroupToDelete.name}</h1>
          <p>Are you sure you want to remove this user from the company?</p>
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

export default requireAdmin(connect(mapStateToProps, { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList, removeUserFromGroup })(UserAssign));