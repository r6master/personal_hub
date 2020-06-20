import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Checkbox, Icon, Table } from 'antd';
import { fetchPermissions, fetchRolePermissions, resetPermissions, resetRolePermissions } from '../../actions';
import CompanyFilter from '../CompanyFilter';
import styles from './PermissionList.module.css';

class PermissionList extends Component {
  componentDidMount() {
    this.props.fetchPermissions();
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (company_id) {
      if (is_system_admin) this.props.fetchRolePermissions(this.props.filtered_company);
      else this.props.fetchRolePermissions(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetPermissions();
    this.props.resetRolePermissions();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company !== this.props.filtered_company) this.props.fetchRolePermissions(this.props.filtered_company);
  }

  renderPermissionTable() {
    const { data, is_fetching } = this.props.role_permissions;
    const { is_system_admin } = this.props.current_user.data;
    const COLUMNS = [
      { title: 'Name', dataIndex: 'role_name', key: 'role_name' },
      ...this.props.permissions.data.map(({ id, name }) => ({
        title: name,
        dataIndex: 'permissions',
        render: (permissions, { role_id }) => {
          return (
            <Checkbox
              defaultChecked={permissions.find(permission => permission.id === id)}
              value={id}
              onChange={e => console.log({ role_id, permission_id: e.target.value })}
            />
          );
        }
      }))
    ];
    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={is_system_admin ? data.filter(({ company_id }) => company_id === this.props.filtered_company) : data}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: is_fetching
        }}
        pagination={false}
        rowKey={(data, index) => {
          console.log(`${index}-${data.company_id}-${data.role_id}-${data.role_name}`);
          return `${data.company_id}-${data.role_id}-${data.role_name}`;
        }}
        size='middle'
      />
    );
  }

  render() {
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