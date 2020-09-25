import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import axios from 'axios';
import { Avatar, Button, Divider, Icon, List, Menu } from 'antd';
import { selectModule, openMenu, toggleDimmer } from '../../actions';
import styles from './Sidebar.module.css';

class OpenedMenu extends Component {
  constructor(props) {
    super(props);
    this.handleMenuClose = this.handleMenuClose.bind(this);
  }

  onMenuItemClick(route) {
    this.props.toggleDimmer(false);
    this.props.selectModule(route, this.props.current_user.data.id);
    this.props.history.push(route);
  }

  handleMenuClose() {
    this.props.toggleDimmer(false);
    this.props.openMenu('');
  }

  renderNotificationsMenu() {
    console.log(this.props.notifications.data);
    return (
      <div className={styles.OpenedMenu}>
        <List
          itemLayout='horizontal'
          dataSource={this.props.notifications?.data}
          renderItem={({ creator_name, read, title }) => {
            const avatarName = `${creator_name
              .split(' ')[0][0]
              .toUpperCase()}${creator_name.split(' ')[1][0].toUpperCase()}`;
            return (
              <List.Item
                actions={[
                  <Button icon='close' size='small' shape='circle' />,
                  <Button
                    size='small'
                    shape='circle'
                    type={read ? 'primary' : ''}
                  />,
                ]}
                className={styles.NotificationContainer}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar className={styles.NotificationAvatar}>
                      {avatarName}
                    </Avatar>
                  }
                  title={title}
                />
              </List.Item>
            );
          }}
        />
      </div>
    );
  }

  renderModulesMenu() {
    return (
      <Menu
        className={styles.OpenedMenu}
        selectedKeys={[this.props.selected_module]}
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
          onClick={() => this.onMenuItemClick('/analytics/summary')}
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
        <Menu.Item
          key='company'
          onClick={() => this.onMenuItemClick('/company/list')}
        >
          <span>Company</span>
        </Menu.Item>
        <Menu.Item
          key='group'
          onClick={() => this.onMenuItemClick('/group/list')}
        >
          <span>Group</span>
        </Menu.Item>
        {/* <Menu.Item
          key='product'
          onClick={() => this.onMenuItemClick('/product/list')}
        >
          <span>Product</span>
        </Menu.Item> */}
        <Menu.Item
          key='user'
          onClick={() => this.onMenuItemClick('/user/list')}
        >
          <span>User</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderUserMenu() {
    return (
      <Menu
        className={styles.OpenedMenu}
        selectedKeys={[this.props.selected_module]}
        theme='light'
      >
        <Menu.Item
          key='profile'
          onClick={() => this.onMenuItemClick('/profile/info')}
        >
          <span>Profile</span>
        </Menu.Item>
        <Menu.Item
          onClick={async () => {
            await axios.get('/api/logout');
            localStorage.setItem('token', '');
            window.location.href = '/';
          }}
        >
          <span>Logout</span>
        </Menu.Item>
      </Menu>
    );
  }

  render() {
    return (
      <>
        <div className={styles.OpenedMenuTitle}>
          <Icon
            className={styles.CloseOpenedMenuBtn}
            type='close'
            onClick={this.handleMenuClose}
          />
          {this.props.opened_menu}
          {this.props.opened_menu === 'Notifications' && (
            <div className={styles.NotificatationsInfoContainer}>
              <p>Unread: {this.props.notifications.unreadCount}</p>
              <Button size='small'>Clear all</Button>
              <Button size='small'>Read all</Button>
            </div>
          )}
        </div>
        <Divider />
        {this[`render${this.props.opened_menu}Menu`]()}
      </>
    );
  }
}

function mapStateToProps({
  current_user,
  notifications,
  opened_menu,
  selected_module,
}) {
  return {
    current_user,
    notifications,
    opened_menu,
    selected_module,
  };
}

export default withRouter(
  connect(mapStateToProps, { selectModule, openMenu, toggleDimmer })(OpenedMenu)
);
