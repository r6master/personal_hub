import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { AiFillProfile, AiFillProject } from 'react-icons/ai';
import {
  FaChartBar,
  FaRegBuilding,
  FaUser,
  FaUserFriends,
} from 'react-icons/fa';
import { FiPackage } from 'react-icons/fi';
import { MdDataUsage } from 'react-icons/md';
import { Avatar, Icon, Layout, Menu } from 'antd';
import { selectModule, openMenu, toggleDimmer } from '../../actions';
import NotificationIcon from './NotificationIcon';
import SubMenu from './SubMenu';
import OpenedMenu from './OpenedMenu';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

const BASIC_MENU = [
  { id: 1, title: 'Modules', icon: 'appstore' },
  { id: 2, title: 'Setting', icon: 'setting' },
];

class Sidebar extends Component {
  componentDidMount() {
    this.handleUrlChange();
  }

  handleUrlChange() {
    this.props.selectModule(
      window.location.pathname,
      this.props.current_user.data.id
    );
    this.props.history.listen(location => {
      this.props.selectModule(
        location.pathname,
        this.props.current_user.data.id
      );
      this.props.openMenu('');
    });
  }

  renderModuleIcon() {
    if (this.props.selected_module === 'guide') return <AiFillProject />;
    if (this.props.selected_module === 'group') return <FaUserFriends />;
    if (this.props.selected_module === 'report') return <AiFillProject />;
    if (this.props.selected_module === 'resource') return <FiPackage />;
    if (this.props.selected_module === 'analytics') return <FaChartBar />;
    if (this.props.selected_module === 'company') return <FaRegBuilding />;
    if (this.props.selected_module === 'user') return <FaUser />;
    if (this.props.selected_module === 'profile') return <AiFillProfile />;
    if (this.props.selected_module === 'usage') return <MdDataUsage />;
    return null;
  }

  renderBasicMenu() {
    return (
      <Menu className={styles.BasicMenu} mode='inline' theme='light'>
        <Menu.Item className={styles.ModuleIcon}>
          {this.renderModuleIcon()}
        </Menu.Item>
        <Menu.Item
          className={styles.NotificationIcon}
          title='Notifications'
          onClick={() => {
            this.props.openMenu('Notifications');
            this.props.toggleDimmer(true);
          }}
        >
          <NotificationIcon iconStyle={styles.BasicMenuIcon} />
        </Menu.Item>
        {BASIC_MENU.map(({ icon, id, title }) => {
          if (
            title === 'Setting' &&
            !this.props.current_user.data.is_system_admin &&
            !this.props.current_user.data.is_company_admin
          ) {
            return null;
          }
          return (
            <Menu.Item
              className={styles.BottomMenu}
              key={id}
              title={title}
              onClick={() => {
                this.props.openMenu(title);
                this.props.toggleDimmer(true);
              }}
            >
              <Icon className={styles.BasicMenuIcon} type={icon} />
            </Menu.Item>
          );
        })}
        <Menu.Item
          className={styles.UserMenu}
          title='Profile'
          onClick={() => {
            this.props.openMenu('Profile');
            this.props.toggleDimmer(true);
          }}
        >
          {this.props.current_user.data.profile_url ? (
            <Avatar
              className={styles.UserAvatarWithSrc}
              src={`/${this.props.current_user.data.profile_url}`}
              size={32}
            />
          ) : (
            <Avatar className={styles.UserAvatar} size={32}>
              {this.props.current_user.data.first_name.charAt(0)}
              {this.props.current_user.data.last_name.charAt(0)}
            </Avatar>
          )}
        </Menu.Item>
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
          collapsedWidth={80}
          theme='light'
          width={
            this.props.opened_menu === 'Notifications' &&
            this.props.notifications.data.length > 0
              ? 350
              : 220
          }
        >
          {!this.props.opened_menu ? this.renderBasicMenu() : <OpenedMenu />}
        </Sider>
        {!this.props.opened_menu && <SubMenu />}
      </div>
    );
  }
}

function mapStateToProps({
  current_user,
  opened_menu,
  selected_module,
  notifications,
}) {
  return {
    current_user,
    notifications,
    opened_menu,
    selected_module,
  };
}

export default withRouter(
  connect(mapStateToProps, { selectModule, openMenu, toggleDimmer })(Sidebar)
);
