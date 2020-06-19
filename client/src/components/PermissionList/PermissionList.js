import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Checkbox, Icon, Table } from 'antd';
import { fetchPermissions, fetchRolePermissions, resetPermissions, resetRolePermissions } from '../../actions';
import CompanyFilter from '../CompanyFilter';
import styles from './PermissionList.module.css';

class PermissionList extends Component {
  componentDidMount() {
    this.props.fetchPermissions();
    this.props.fetchRolePermissions();
  }

  componentWillUnmount() {
    this.props.resetPermissions();
    this.props.resetRolePermissions();
  }

  renderPermissionTable() {
    const { data, is_fetching } = this.props.role_permissions;
    const { is_system_admin } = this.props.current_user.data;
    const COLUMNS = [
      { title: 'Name', dataIndex: 'role_name', key: 'role_id' },
      ...this.props.permissions.data.map(({ id, name }) => ({
        title: name,
        render: ({ id }) => (
          <Checkbox
            onChange={val => console.log(val)}
          />
        )
      }))
    ];
    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={is_system_admin ? data.filter(({ company_id }) => company_id === this.props.filtered_company) : data}
        // dataSource={this.props.permissions.data}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: is_fetching
        }}
        pagination={false}
        rowKey={({ role_id }) => role_id}
        size='middle'
      />
    );
  }

  render() {
    console.log(this.props.role_permissions)
    return (
      <div>
        <CompanyFilter />
        {this.renderPermissionTable()}
      </div>
    );
  }
}

function mapStateToProps({ current_user, filtered_company, permissions, role_permissions }) {
  return {
    current_user,
    filtered_company,
    permissions,
    role_permissions
  };
};

export default connect(mapStateToProps, { fetchPermissions, fetchRolePermissions, resetPermissions, resetRolePermissions })(PermissionList);