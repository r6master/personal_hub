import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Result } from 'antd';

export default ChildComponent => {
  class ComposedComponent extends Component {
    renderResult() {
      const { data } = this.props.current_user;

      if (data === '') {
        return null;
      }

      if (data.is_system_admin || data.is_company_admin) {
        return <ChildComponent {...this.props} />;
      }

      return (
        <Result
          status='warning'
          subTitle='You do not have permission to view this page'
          title='Access Denied'
        />
      );
    }

    render() {
      return this.renderResult();
    }
  }

  const mapStateToProps = ({ current_user }) => {
    return { current_user };
  };

  return withRouter(connect(mapStateToProps)(ComposedComponent));
}