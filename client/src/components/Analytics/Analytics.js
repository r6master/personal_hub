import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Result } from 'antd';
import CompanyFilter from '../CompanyFilterDropdown';

class Analytics extends Component {
  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(9)
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the analytics summary'
        />
      );
    }

    return (
      <div>
        <CompanyFilter />
        <h1>Analytics Coming Soon</h1>
      </div>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user,
  };
}

export default connect(mapStateToProps)(Analytics);
