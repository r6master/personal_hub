import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import axios from 'axios';
import { Button, Divider, Icon, Menu } from 'antd';
import { selectModule, selectOpenedMenu } from '../../actions';
import styles from './Sidebar.module.css';

class SelectedMenu extends Component {
  renderNotificationsMenu() {
    return (
      <div className={styles.SelectedMenu}>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <span>Item 1</span>
          <Button icon='delete' shape='circle' size='small' type='danger' />
        </div>
      </div>
    );
  }

  renderModulesMenu() {
    return (
      <Menu className={styles.SelectedMenu} selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='Job' onClick={() => {
          this.props.selectModule('Job');
          this.props.history.push('/job/list');
        }}>
          <Icon type='alert' />
          <span>Job Manager</span>
        </Menu.Item>
        <Menu.Item key='CMS' onClick={() => {
          this.props.selectModule('CMS');
          this.props.history.push('/contents/list');
        }}>
          <Icon type='file' />
          <span>Content Manager</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderSettingMenu() {
    return (
      <Menu className={styles.SelectedMenu} selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/setting/group' onClick={() => this.props.history.push('/setting/group')}>
          <Icon type='table' />
          <span>Group</span>
        </Menu.Item>
        <Menu.Item key='/setting/company' onClick={() => this.props.history.push('/setting/company')}>
          <Icon type='team' />
          <span>Company</span>
        </Menu.Item>
        <Menu.Item key='/setting/users' onClick={() => this.props.history.push('/setting/users')}>
          <Icon type='user-add' />
          <span>User</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderUserMenu() {
    return (
      <Menu className={styles.SelectedMenu} selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/user/profile' onClick={() => this.props.history.push('/user/profile')}>
          <Icon type='user' />
          <span>Profile</span>
        </Menu.Item>
        <Menu.Item onClick={async () => {
          await axios.get('/api/logout');
          localStorage.removeItem('menu');
          localStorage.removeItem('token');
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
        <div className={styles.SelectedMenuTitle}>
          <Icon
            className={styles.CloseSelectedMenuBtn}
            type='close'
            onClick={() => this.props.selectOpenedMenu('')}
          />
          {this.props.opened_menu}
        </div>
        <Divider />
        {this.props.opened_menu === 'Notifications' && this.renderNotificationsMenu()}
        {this.props.opened_menu === 'Modules' && this.renderModulesMenu()}
        {this.props.opened_menu === 'Setting' && this.renderSettingMenu()}
        {this.props.opened_menu === 'User' && this.renderUserMenu()}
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

export default withRouter(connect(mapStateToProps, { selectModule, selectOpenedMenu })(SelectedMenu));