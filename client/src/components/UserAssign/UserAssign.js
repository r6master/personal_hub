import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Select, Form, Table, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import styles from './UserAssign.module.css';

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
          <Icon
            className={styles.DeleteIcon}
            type='minus'
            onClick={() => {
              console.log(data)
              // this.handleModalOpen();
              // this.setState({ userToDelete: data });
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