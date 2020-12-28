import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Route, withRouter } from 'react-router-dom';
import { Result } from 'antd';
import withAuth from '../../hocs/withAuth';

class PrivateRouteWithModule extends Component {
  render() {
    const { component: Component, path, featureID } = this.props;
    const { is_fetching } = this.props.current_user;
    const { level_1_menus, level_2_menus, level_3_menus } =
      this.props.current_user.data.menu || {};
    const allMenus = [level_1_menus, level_2_menus, level_3_menus].reduce(
      (acc, curr) => acc.concat(curr),
      []
    );
    if (is_fetching === null) return null;
    if (
      is_fetching === false &&
      !this.props.current_user.data.is_system_admin &&
      !allMenus.find(({ feature_id }) => feature_id === featureID)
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

function mapStateToProps({ current_user }) {
  return { current_user };
}

export default withRouter(
  withAuth(connect(mapStateToProps)(PrivateRouteWithModule))
);
