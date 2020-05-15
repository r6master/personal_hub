import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Avatar, Icon, Layout, Menu } from 'antd';
import { selectModule, openMenu, toggleDimmer } from '../../actions';
import ModuleSubMenu from './ModuleSubMenu';
import OpenedMenu from './OpenedMenu';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

const BASIC_MENU = [
  { id: 1, title: 'Setting', icon: 'setting' },
  { id: 2, title: 'Modules', icon: 'appstore' },
  { id: 3, title: 'Notifications', icon: 'notification' }
];

class Sidebar extends Component {
  componentDidMount() {
    this.onModuleChange();
    this.onRouteChange();
  }

  onModuleChange() {
    if (window.location.pathname.includes('/contents')) {
      this.props.selectModule('CMS');
      this.props.openMenu('');
    };
    if (window.location.pathname.includes('/job')) {
      this.props.selectModule('Job')
      this.props.openMenu('');
    };
    if (window.location.pathname.includes('/setting')) return this.props.openMenu('Setting');
    if (window.location.pathname.includes('/user/profile')) return this.props.openMenu('User');
  }

  onRouteChange() {
    this.props.history.listen(location => {
      if (location.pathname.includes('/contents')) {
        this.props.selectModule('CMS');
        this.props.openMenu('');
      };
      if (location.pathname.includes('/job')) {
        this.props.selectModule('Job')
        this.props.openMenu('');
      };
      if (location.pathname.includes('/setting')) return this.props.openMenu('Setting');
      if (location.pathname.includes('/user/profile')) return this.props.openMenu('User');
    });
  }

  renderModuleIcon() {
    let type;
    if (this.props.selected_module === 'Job') type = 'alert';
    if (this.props.selected_module === 'CMS') type = 'file';
    if (this.props.selected_module === 'Analytics') type = 'line-chart';

    return <Icon type={type} />;
  }

  renderBasicMenu() {
    return (
      <Menu
        className={styles.BasicMenu}
        mode='inline'
        theme='light'
      >
        <Menu.Item className={styles.ModuleIcon}>
          {this.renderModuleIcon()}
          <span>{this.props.selected_module}</span>
        </Menu.Item>
        {BASIC_MENU.map(({ icon, id, title }, index) => (
          <Menu.Item
            className={styles.BottomMenu}
            key={id}
            onClick={() => {
              this.props.openMenu(title);
              this.props.toggleDimmer(true);
            }}
            style={{
              position: 'absolute',
              bottom: (index + 1) * 40,
              left: 0,
              right: 0,
              margin: 'auto'
            }}
          >
            <Icon type={icon} />
            <span>{title}</span>
          </Menu.Item>
        ))}
        <div
          className={styles.UserMenu}
          onClick={() => {
            this.props.openMenu('User');
            this.props.toggleDimmer(true);
          }}
        >
          <Avatar className={styles.UserAvatar} size='small'>
            {this.props.current_user.data.first_name.charAt(0)}{this.props.current_user.data.last_name.charAt(0)}
          </Avatar>
        </div>
      </Menu>
    );
  }

  render() {
    return (
      <div className={styles.SidebarContainer}>
        <Sider
          defaultCollapsed
          className={styles.Sidebar}
          collapsed={!this.props.opened_menu}
          collapsedWidth={60}
          theme='light'
          width={210}
        >
          {!this.props.opened_menu ? this.renderBasicMenu() : <OpenedMenu />}
        </Sider>
        {!this.props.opened_menu && <ModuleSubMenu />}
      </div>
    );
  }
}

function mapStateToProps({ current_user, opened_menu, selected_module }) {
  return {
    current_user,
    opened_menu,
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule, openMenu, toggleDimmer })(Sidebar));