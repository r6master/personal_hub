import React, { Component } from 'react';
import CompanyFilter from '../CompanyFilter';

class PermissionList extends Component {
  render() {
    return (
      <div>
        <CompanyFilter />
        <h1>Permission</h1>
      </div>
    );
  }
}

export default PermissionList;