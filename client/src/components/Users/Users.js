import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button, Select, Form, message, Icon, Popconfirm, Divider } from 'antd';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import requireAdmin from '../../utils/requireAdmin';
import AddUserModal from '../Modals/AddUserModal';
import ModifyUserModal from '../Modals/ModifyUserModal';
import styles from './Users.module.css';

const { Option } = Select;

class Users extends Component {
  constructor(props) {
    super(props);
    this.state = {
      addModalVisible: false,
      companyId: this.props.current_user.data.company_id || 1,
      isFetching: false,
      modifyItemData: null,
      modifyModalVisible: false
    };
    this.handleModalOk = this.handleModalOk.bind(this);
    this.handleModalCancel = this.handleModalCancel.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) this.props.fetchCompanyRoles(this.props.filtered_company);
    else this.props.fetchCompanyRoles(company_id);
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

  handleModalOk(type) {
    this.setState({ [`${type}ModalVisible`]: false });
  }

  handleModalCancel(type) {
    this.setState({ [`${type}ModalVisible`]: false });
  }

  renderRoleDropdownItem() {
    return this.props.company_roles.data.map(({ id, name }) => <Option key={id}>{name}</Option>);
  }

  render() {
    const { selected_group_level_item } = this.props.group_level;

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
          <Select
            className={styles.Input}
            disabled={Object.entries(selected_group_level_item).length === 0}
            placeholder='Filter by role'
            onSelect={value => console.log(value)}
          >
            {this.renderRoleDropdownItem()}
          </Select>
          <h1>User table here</h1>
        </GroupLevelDropdownWrapper>
        <AddUserModal
          companyId={this.state.companyId}
          onCancel={this.handleModalCancel}
          onOk={this.handleModalOk}
          onSuccess={this.props.fetchUsersList}
          visible={this.state.addModalVisible}
        />
        <ModifyUserModal
          data={this.state.modifyItemData}
          onCancel={this.handleModalCancel}
          onOk={this.handleModalOk}
          onSuccess={this.props.fetchUsersList}
          visible={this.state.modifyModalVisible}
        />
      </>
    );
  }
}

function mapStateToProps({ companies, company_roles, current_user, filtered_company, group_level, users }) {
  return {
    companies,
    company_roles,
    current_user,
    filtered_company,
    group_level,
    users
  };
};

export default requireAdmin(connect(mapStateToProps, { fetchCompanyRoles, fetchUserGroupRoles, fetchUsersList })(Form.create({ name: 'company-list' })(Users)));