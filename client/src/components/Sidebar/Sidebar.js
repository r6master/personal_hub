import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router-dom';
import axios from 'axios';
import { Button, Icon, Layout, Menu } from 'antd';
import { selectModule } from '../../actions';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

const BASIC_MENU = [
  { id: 2, title: 'Notifications', icon: 'notification' },
  { id: 3, title: 'Modules', icon: 'appstore' },
  { id: 4, title: 'Setting', icon: 'setting' },
  { id: 5, title: 'User', icon: 'user' },
];

class Sidebar extends Component {
  state = {
    collapsed: true,
    selectedMenu: ''
  };

  renderBasicMenu() {
    return (
      <div className={styles.SidebarContainer}>
        <Sider
          defaultCollapsed
          width={260}
          theme='light'
        >
          <Menu
            className={styles.BasicMenu}
            theme='light'
            defaultSelectedKeys={['1']}
            mode='inline'
          >
            <Menu.Item key='1'>
              <Icon type='alert' />
              <span>{this.props.selected_module}</span>
            </Menu.Item>
            {BASIC_MENU.map(({ icon, id, title }) => (
              <Menu.Item
                key={id}
                onClick={() => this.setState({ collapsed: false, selectedMenu: title })}
              >
                <Icon type={icon} />
                <span>{title}</span>
              </Menu.Item>
            ))}
          </Menu>
        </Sider>
        <Sider
          theme='light'
          width={180}
        >
          {/* {this.props.selected_module && this[`render${this.props.selected_module}SubMenu`]()} */}
          {this.props.selected_module === 'Job' ? this.renderJobSubMenu() : this.props.selected_module === 'CMS' ? this.renderCMSSubMenu() : null}
        </Sider>
      </div>
    );
  }

  renderJobSubMenu() {
    return (
      <Menu defaultSelectedKeys={['1']}>
        <Menu.Item key='1'>
          <Link to='/job/list'>Job List</Link>
        </Menu.Item>
        <Menu.Item key='2'>
          <Link to='/job/create'>Job Create</Link>
        </Menu.Item>
        <Menu.Item key='3'>
          <Link to='/job/assign'>Job Assign</Link>
        </Menu.Item>
      </Menu>
    );
  }

  renderCMSSubMenu() {
    return (
      <Menu defaultSelectedKeys={['1']}>
        <Menu.Item key='1'>
          <Link to='/contents/list'>Contents List</Link>
        </Menu.Item>
        <Menu.Item key='2'>
          <Link to='/resources/list'>Resources List</Link>
        </Menu.Item>
        <Menu.Item key='3'>
          <Link to='/resources/add'>Add Resource</Link>
        </Menu.Item>
      </Menu>
    );
  }

  renderNotificationsSubMenu() {
    return (
      <Menu>
        <Menu.Item>display notifications here</Menu.Item>
      </Menu>
    );
  }

  renderModulesSubMenu() {
    return (
      <Menu>
        <Menu.Item onClick={() => {
          this.props.selectModule('Job');
          this.props.history.push('/job/list');
          this.setState({ collapsed: true });
        }}>
          <Icon type='alert' />
          <span>Job Manager</span>
        </Menu.Item>
        <Menu.Item onClick={() => {
          this.props.selectModule('CMS');
          this.props.history.push('/contents/list');
          this.setState({ collapsed: true });
        }}>
          <Icon type='table' />
          <span>Content Manager</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderSettingSubMenu() {
    return (
      <Menu>
        <Menu.Item onClick={() => this.props.history.push('/admin/group')}>
          <Icon type='table' />
          <span>Group</span>
        </Menu.Item>
        <Menu.Item onClick={() => this.props.history.push('/admin/company')}>
          <Icon type='team' />
          <span>Company</span>
        </Menu.Item>
        <Menu.Item onClick={() => this.props.history.push('/admin/users')}>
          <Icon type='user' />
          <span>User</span>
        </Menu.Item>
      </Menu>
    );
  }

  renderUserSubMenu() {
    return (
      <Menu>
        <Menu.Item onClick={() => this.props.history.push('/profile')}>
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

  renderSelectedMenu() {
    return (
      <Sider
        theme='light'
        width={260}
        className={`fade-in ${styles.SelectedMenu}`}
      >
        <h3>
          <Button
            ghost
            className={styles.CloseSelectedMenuBtn}
            icon='close'
            shape='circle'
            size='small'
            type='primary'
            onClick={() => this.setState({ collapsed: true, selectedMenu: '' })}
          />
          {this.state.selectedMenu}
        </h3>
        {this[`render${this.state.selectedMenu}SubMenu`]()}
      </Sider>
    );
  }

  render() {
    return (
      <>
        {this.state.collapsed && this.renderBasicMenu()}
        {!this.state.collapsed && this.renderSelectedMenu()}
      </>
    );
  }
}

function mapStateToProps({ selected_module }) {
  return {
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule })(Sidebar));