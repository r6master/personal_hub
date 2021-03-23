// 특정 컴포넌트에 접근하려는 사용자가 permission 이 있는지 체크하는 로직

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Route } from 'react-router-dom';
import { Result } from 'antd';
import withAuth from '../../hocs/withAuth';

class PrivateRouteWithModule extends Component {
  render() {
    const { component: Component, path, featureID } = this.props;
    const { is_fetching, error_msg } = this.props.current_user;
    const { level_1_menus, level_2_menus, level_3_menus } =
      this.props.current_user.data.menu || {};
    const allMenus = [level_1_menus, level_2_menus, level_3_menus].reduce(
      (acc, curr) => acc.concat(curr),
      []
    );
    if (is_fetching === null || error_msg) return null;
    if (
      is_fetching === false &&
      !this.props.current_user.data.is_system_admin &&
      !allMenus.find(({ feature_id }) => feature_id === featureID)
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to access this page'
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

export default withAuth(connect(mapStateToProps)(PrivateRouteWithModule));
