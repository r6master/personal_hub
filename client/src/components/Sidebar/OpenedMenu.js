import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import axios from 'axios';
import { Button, Divider, Icon, Menu } from 'antd';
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
    return (
      <div className={styles.OpenedMenu}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
          }}
        >
          <span>Item 1</span>
          <Button icon='delete' shape='circle' size='small' type='danger' />
        </div>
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
        </div>
        <Divider />
        {this[`render${this.props.opened_menu}Menu`]()}
      </>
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
