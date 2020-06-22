import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';

export default ChildComponent => {
  class ComposedComponent extends Component {
    componentDidMount() {
      this.redirectUser();
    }

    componentDidUpdate() {
      this.redirectUser();
    }

    redirectUser() {
      const { is_fetching, data } = this.props.current_user;
      if (is_fetching === null) {
        return;
      }

      // If user is not authenticated through passport, redirect the user back to '/' route
      if (!is_fetching && typeof data !== 'object') this.props.history.push('/');
      if (!is_fetching && !data.is_auth_email) this.props.history.push('/no_auth_email');
    }

    render() {
      return <ChildComponent {...this.props} />;
    }
  }

  const mapStateToProps = ({ current_user }) => {
    return { current_user };
  };

  return withRouter(connect(mapStateToProps)(ComposedComponent));
}