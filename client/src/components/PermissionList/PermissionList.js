import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Table } from 'antd';
import { fetchRolePermissions, resetRolePermissions } from '../../actions';
import CompanyFilter from '../CompanyFilter';
import styles from './PermissionList.module.css';

class PermissionList extends Component {
  componentDidMount() {
    this.props.fetchRolePermissions();
  }

  componentWillUnmount() {
    this.props.resetRolePermissions();
  }

  renderPermissionTable() {
    const { data } = this.props.role_permissions;
    const { is_system_admin } = this.props.current_user.data;
    const rowSelection = {
      // selectedRowKeys: data.map(({ id }) => id),
      // onChange: (_selectedRowKeys, selectedRows) => this.props.changeCompanyModules(selectedRows),
      // onSelect: () => this.setState({ isChanged: true }),
      // onSelectAll: () => this.setState({ isChanged: true })
    };
    const COLUMNS = data.map(({ permission_name }, index) => ({
      title: permission_name,
      key: index
    }));
    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={is_system_admin ? data.filter(({ company_id }) => company_id === this.props.filtered_company) : data}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: this.props.role_permissions.is_fetching
        }}
        pagination={false}
        rowKey={({ id }) => id}
        rowSelection={rowSelection}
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

function mapStateToProps({ current_user, filtered_company, role_permissions }) {
  return {
    current_user,
    filtered_company,
    role_permissions
  };
};

export default connect(mapStateToProps, { fetchRolePermissions, resetRolePermissions })(PermissionList);