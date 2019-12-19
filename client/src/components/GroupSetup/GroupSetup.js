import React, { Component } from 'react';
import { connect } from 'react-redux';
import { fetchCompanyGroup } from '../../actions';

class GroupSetup extends Component {
  componentDidMount() {
    this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
  }

  render() {
    console.log(this.props.company_group)
    return (
      <div>
        <h1>Group Setup</h1>
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_group }) {
  return {
    current_user,
    company_group
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup })(GroupSetup);