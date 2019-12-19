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
      if (!is_fetching && typeof data !== 'object') {
        this.props.history.push('/');
      }
    }

    renderResult() {
      const { data, data: { is_admin } } = this.props.current_user;

      if (data === '') {
        return null;
      }

      if (is_admin) {
        return <ChildComponent {...this.props} />;
      }

      return this.props.history.goBack();
    }

    render() {
      return (
        <>
          {this.renderResult()}
        </>
      )
    }
  }

  const mapStateToProps = ({ current_user }) => {
    return { current_user };
  };

  return withRouter(connect(mapStateToProps)(ComposedComponent));
}