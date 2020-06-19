import React, { Component } from 'react';
import { connect } from 'react-redux';
import { fetchRolePermissions, resetRolePermissions } from '../../actions';
import CompanyFilter from '../CompanyFilter';

class PermissionList extends Component {
  componentDidMount() {
    this.props.fetchRolePermissions();
  }

  componentWillUnmount() {
    this.props.resetRolePermissions();
  }

  render() {
    console.log(this.props.role_permissions)
    return (
      <div>
        <CompanyFilter />
        <h1>Permission</h1>
      </div>
    );
  }
}

function mapStateToProps({ role_permissions }) {
  return {
    role_permissions
  };
};

export default connect(mapStateToProps, { fetchRolePermissions, resetRolePermissions })(PermissionList);