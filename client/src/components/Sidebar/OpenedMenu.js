import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Divider, Icon, Menu, Typography } from 'antd';
import { selectModule, openMenu, toggleDimmer } from '../../actions';
import NotificationList from './NotificationList';
import styles from './Sidebar.module.css';

const { Text } = Typography;

class OpenedMenu extends Component {
  constructor(props) {
    super(props);
    this.handleMenuClose = this.handleMenuClose.bind(this);
  }

  onMenuItemClick(route) {
    this.props.selectModule(route, this.props.current_user.data.id);
    this.props.history.push(route);
    this.handleMenuClose();
  }

  handleMenuClose() {
    this.props.toggleDimmer(false);
    this.props.openMenu('');
  }

  renderNotificationsMenu() {
    return (
      <div className={styles.OpenedMenu}>
        <NotificationList />
      </div>
    );
  }

  renderModulesMenu() {
    return (
      <Menu
        className={styles.OpenedMenu}
        selectedKeys={[
          this.props.selected_module === 'report'
            ? 'guide'
            : this.props.selected_module,
        ]}
        theme='light'
      >
        <Menu.Item
          key='guide'
          onClick={() => this.onMenuItemClick('/guide/list')}
        >
          <span>Guide</span>
        </Menu.Item>
        <Menu.Item
          key='resource'
          onClick={() => this.onMenuItemClick('/resource/list')}
        >
          <span>Resource</span>
        </Menu.Item>
        <Menu.Item
          key='analytics'
          onClick={() => {
            const url =
              this.props.current_user.data.is_system_admin ||
              this.props.current_user.data.is_company_admin
                ? '/analytics/job_summary'
                : '/analytics/my_job_summary';
            return this.onMenuItemClick(url);
          }}
        >
          <span>Analytics</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderSettingMenu() {
    return (
      <Menu
        className={styles.OpenedMenu}
        selectedKeys={[this.props.selected_module]}
        theme='light'
      >
        {(this.props.current_user.data.is_system_admin ||
          this.props.current_user.data.is_company_admin) && (
          <Menu.Item
            key='company'
            onClick={() => this.onMenuItemClick('/company/list')}
          >
            <span>Company</span>
          </Menu.Item>
        )}
        {(this.props.current_user.data.is_system_admin ||
          this.props.current_user.data.is_company_admin) && (
          <Menu.Item
            key='group'
            onClick={() => this.onMenuItemClick('/group/list')}
          >
            <span>Group</span>
          </Menu.Item>
        )}
        {(this.props.current_user.data.is_system_admin ||
          this.props.current_user.data.is_company_admin) && (
          <Menu.Item
            key='user'
            onClick={() => this.onMenuItemClick('/user/list')}
          >
            <span>User</span>
          </Menu.Item>
        )}
        <Menu.Item
          key='usage'
          onClick={() => this.onMenuItemClick('/usage/summary')}
        >
          <span>Usage</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderProfileMenu() {
    return (
      <Menu
        className={styles.OpenedMenu}
        selectedKeys={[this.props.selected_module]}
      >
        <Menu.Item
          key='profile'
          onClick={() => this.onMenuItemClick('/profile/info')}
        >
          <span>Profile</span>
        </Menu.Item>
      </Menu>
    );
  }

  render() {
    return (
      <div className={styles.OpenedMenuContainer}>
        <div className={styles.OpenedMenuTitle}>
          <Icon
            className={styles.CloseOpenedMenuBtn}
            type='close'
            onClick={this.handleMenuClose}
          />
          <Text strong>{this.props.opened_menu}</Text>
        </div>
        <Divider />
        {this[`render${this.props.opened_menu}Menu`]()}
      </div>
    );
  }
}

function mapStateToProps({ current_user, opened_menu, selected_module }) {
  return {
    current_user,
    opened_menu,
    selected_module,
  };
}

export default withRouter(
  connect(mapStateToProps, { selectModule, openMenu, toggleDimmer })(OpenedMenu)
);
