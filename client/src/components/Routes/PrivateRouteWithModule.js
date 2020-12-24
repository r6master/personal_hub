import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Route, withRouter } from 'react-router-dom';
import { Result } from 'antd';
import withAuth from '../../hocs/withAuth';

class PrivateRouteWithModule extends Component {
  render() {
    const { component: Component, path } = this.props;
    const {
      level1Menus,
      level2Menus,
      level3Menus,
      buttons,
      is_fetching,
    } = this.props.menu;
    const allFeatures = [
      ...level1Menus,
      ...level2Menus,
      ...level3Menus,
      ...buttons,
    ];
    if (is_fetching === null) return null;
    if (
      is_fetching === false &&
      !this.props.current_user.data.is_system_admin &&
      !allFeatures.find(
        ({ feature_id }) => feature_id === this.props.selected_module.id
      )
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to access this module'
        />
      );
    }

    return (
      <Route exact path={path} render={props => <Component {...props} />} />
    );
  }
}

function mapStateToProps({ current_user, menu, selected_module }) {
  return {
    current_user,
    menu,
    selected_module,
  };
}

export default withRouter(
  withAuth(connect(mapStateToProps)(PrivateRouteWithModule))
);
