import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Route, Redirect } from 'react-router-dom';
import requireAuth from '../../utils/requireAuth';

class CheckModuleRoute extends Component {
  render() {
    const { data, is_fetching } = this.props.company_modules;
    const Component = this.props.component;

    if (is_fetching === null) return null;
    if (is_fetching === false && !data.find(({ name }) => name.toLowerCase() === this.props.selected_menu)) {
      return <Redirect to='/company/list' />;
    }

    return (
      <Route
        exact
        path={this.props.path}
        render={routeProps => <Component {...routeProps} {...this.props} />}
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

export default requireAuth(connect(mapStateToProps)(CheckModuleRoute));