import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Route, withRouter } from 'react-router-dom';
import requireAuth from '../../utils/requireAuth';

class PrivateRouteWithModule extends Component {
  render() {
    const { component: Component, history, path } = this.props;
    const { data, is_fetching } = this.props.company_modules;

    if (is_fetching === null) return null;
    if (is_fetching === false && !data.find(({ name }) => name.toLowerCase() === this.props.selected_menu)) {
      history.goBack();
      return null;
    }

    return (
      <Route
        exact
        path={path}
        render={routeProps => <Component {...routeProps} />}
      />
    );
  }
}

const mapStateToProps = ({ company_modules, selected_menu }) => {
  return {
    company_modules,
    selected_menu
  };
};

export default withRouter(requireAuth(connect(mapStateToProps)(PrivateRouteWithModule)));