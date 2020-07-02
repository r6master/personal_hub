import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Select, Form, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import UserTable from '../UserTable';
import { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';

const { Option } = Select;

class UserAssign extends Component {
  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (selected_group_level_item.id && prevProps.group_level.selected_group_level_item.id !== selected_group_level_item.id) {
      this.props.fetchUserGroupRoles(selected_group_level_item.id);
    }

    if (prevProps.filtered_company !== this.props.filtered_company) {
      this.props.fetchCompanyRoles(this.props.filtered_company);
    }
  }

  renderRoleDropdownItem() {
    return this.props.company_roles.data.map(({ id, name }) => <Option key={id}>{name}</Option>);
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
        dataIndex: 'role_name',
        key: 'role_name',
      },
      {
        title: '',
        key: 'action',
        render: (_text, data) => (
          <Button
            ghost
            icon='delete'
            type='danger'
            onClick={() => {
              console.log(data)
              // this.handleModalOpen();
              // this.setState({ userToDelete: data });
            }}
          >
            Delete
          </Button>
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
            <UserTable
              columns={columns}
              data={this.props.user_group_role.data}
              isFetching={this.props.user_group_role.is_fetching}
            />
          )}
        </GroupLevelDropdownWrapper>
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

export default requireAdmin(connect(mapStateToProps, { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList })(UserAssign));