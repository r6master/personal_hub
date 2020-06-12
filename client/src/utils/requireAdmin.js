import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Button, Result } from 'antd';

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
      const { data } = this.props.current_user;

      if (data === '') {
        return null;
      }

      if (data.is_system_admin) {
        return <ChildComponent {...this.props} />;
      }

      return (
        <Result
          status='error'
          subTitle='You are not authorized to access this page.'
          title='Access Denied'
          extra={
            <Button
              type='primary'
              icon='arrow-left'
              onClick={() => this.props.history.push('/')}
            >
              Back to home
            </Button>
          }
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