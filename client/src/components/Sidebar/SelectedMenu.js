import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import axios from 'axios';
import { Button, Divider, Icon, Menu } from 'antd';
import { selectModule } from '../../actions';
import styles from './Sidebar.module.css';

class SelectedMenu extends Component {
  renderNotificationsMenu() {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <span>Item 1</span>
          <Button icon='delete' shape='circle' size='small' type='danger' />
        </div>
      </div>
    );
  }

  renderModulesMenu() {
    return (
      <Menu selectedKeys={[`${this.props.selected_module}`]} theme='light'>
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
      <Menu selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/admin/group' onClick={() => this.props.history.push('/admin/group')}>
          <Icon type='table' />
          <span>Group</span>
        </Menu.Item>
        <Menu.Item key='/admin/company' onClick={() => this.props.history.push('/admin/company')}>
          <Icon type='team' />
          <span>Company</span>
        </Menu.Item>
        <Menu.Item key='/admin/users' onClick={() => this.props.history.push('/admin/users')}>
          <Icon type='user-add' />
          <span>User</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderUserMenu() {
    return (
      <Menu selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/profile' onClick={() => this.props.history.push('/profile')}>
          <Icon type='user' />
          <span>Profile</span>
        </Menu.Item>
        <Menu.Item onClick={async () => {
          await axios.get('/api/logout');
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
        <span>
          <Icon
            className={styles.CloseSelectedMenuBtn}
            type='close'
            onClick={this.props.handleMenuClose}
          />
          {this.props.openedMenu}
        </span>
        <Divider />
        {this.props.openedMenu === 'Notifications' && this.renderNotificationsMenu()}
        {this.props.openedMenu === 'Modules' && this.renderModulesMenu()}
        {this.props.openedMenu === 'Setting' && this.renderSettingMenu()}
        {this.props.openedMenu === 'User' && this.renderUserMenu()}
      </>
    );
  }
}

function mapStateToProps({ selected_module }) {
  return {
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule })(SelectedMenu));