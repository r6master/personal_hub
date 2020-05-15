import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import axios from 'axios';
import { Button, Divider, Icon, Menu } from 'antd';
import { selectModule, openMenu, toggleDimmer } from '../../actions';
import styles from './Sidebar.module.css';

class OpenedMenu extends Component {
  onMenuItemClick(route) {
    this.props.toggleDimmer(false);
    this.props.history.push(route);
  }

  renderNotificationsMenu() {
    return (
      <div className={styles.OpenedMenu}>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <span>Item 1</span>
          <Button icon='delete' shape='circle' size='small' type='danger' />
        </div>
      </div>
    );
  }

  renderModulesMenu() {
    return (
      <Menu className={styles.OpenedMenu} selectedKeys={[`${this.props.selected_module}`]} theme='light'>
        <Menu.Item key='Job' onClick={() => {
          this.props.selectModule('Job');
          this.onMenuItemClick('/job/list');
        }}>
          <Icon type='alert' />
          <span>Job Manager</span>
        </Menu.Item>
        <Menu.Item key='CMS' onClick={() => {
          this.props.selectModule('CMS');
          this.onMenuItemClick('/contents/list');
        }}>
          <Icon type='file' />
          <span>Content Manager</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderSettingMenu() {
    return (
      <Menu className={styles.OpenedMenu} selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/setting/group' onClick={() => this.onMenuItemClick('/setting/group')}>
          <Icon type='table' />
          <span>Group</span>
        </Menu.Item>
        <Menu.Item key='/setting/company' onClick={() => this.onMenuItemClick('/setting/company')}>
          <Icon type='team' />
          <span>Company</span>
        </Menu.Item>
        <Menu.Item key='/setting/users' onClick={() => this.onMenuItemClick('/setting/users')}>
          <Icon type='user-add' />
          <span>User</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderUserMenu() {
    return (
      <Menu className={styles.OpenedMenu} selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/user/profile' onClick={() => this.onMenuItemClick('/user/profile')}>
          <Icon type='user' />
          <span>Profile</span>
        </Menu.Item>
        <Menu.Item onClick={async () => {
          await axios.get('/api/logout');
          localStorage.setItem('menu', '');
          localStorage.setItem('token', '');
          window.location.href = '/';
        }}
        >
          <Icon type='logout' />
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
            onClick={() => {
              this.props.toggleDimmer(false);
              this.props.openMenu('');
            }}
          />
          {this.props.opened_menu}
        </div>
        <Divider />
        {this[`render${this.props.opened_menu}Menu`]()}
      </>
    );
  }
}

function mapStateToProps({ opened_menu, selected_module }) {
  return {
    opened_menu,
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule, openMenu, toggleDimmer })(OpenedMenu));