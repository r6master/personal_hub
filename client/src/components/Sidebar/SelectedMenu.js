import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import axios from 'axios';
import { Button, Divider, Icon, Layout, Menu } from 'antd';
import { selectModule } from '../../actions';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

class SelectedMenu extends Component {
  renderNotificationsMenu() {
    return (
      <Menu theme='light'>
        <Menu.Item>Display notifications here</Menu.Item>
      </Menu>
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
          <Icon type='table' />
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
          <Icon type='user' />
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
      <Sider
        theme='light'
        width={230}
        className={`fade-in ${styles.SelectedMenu}`}
      >
        <span>
          <Button
            ghost
            className={styles.CloseSelectedMenuBtn}
            icon='close'
            shape='circle'
            type='danger'
            onClick={this.props.handleMenuClose}
          />
          {this.props.selectedMenu}
        </span>
        <Divider />
        {this.props.selectedMenu === 'Notifications' && this.renderNotificationsMenu()}
        {this.props.selectedMenu === 'Modules' && this.renderModulesMenu()}
        {this.props.selectedMenu === 'Setting' && this.renderSettingMenu()}
        {this.props.selectedMenu === 'User' && this.renderUserMenu()}
      </Sider>
    );
  }
}

function mapStateToProps({ selected_module }) {
  return {
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule })(SelectedMenu));