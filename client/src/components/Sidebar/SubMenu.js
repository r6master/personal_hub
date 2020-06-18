import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

class SubMenu extends Component {
  guideMenu() {
    return (
      <Menu selectedKeys={[this.props.location.pathname]} theme='light'>
        <Menu.Item key='/guide/list'>
          <Link to='/guide/list'>Guide List</Link>
        </Menu.Item>
        <Menu.Item key='/guide/create'>
          <Link to='/guide/create'>Create Guide</Link>
        </Menu.Item>
        <Menu.Item key='/guide/assign'>
          <Link to='/guide/assign'>Assign Guide</Link>
        </Menu.Item>
        <Menu.Item key='/guide/my'>
          <Link to='/guide/my'>My Guide</Link>
        </Menu.Item>
        <Menu.Item key='/report/list'>
          <Link to='/report/list'>Report List</Link>
        </Menu.Item>
      </Menu>
    );
  }

  contentsMenu() {
    return (
      <Menu selectedKeys={[this.props.location.pathname]} theme='light'>
        {/* <Menu.Item key='/contents/scenarios'>
          <Link to='/contents/scenarios'>Contents List</Link>
        </Menu.Item> */}
        <Menu.Item key='/contents/list'>
          <Link to='/contents/list'>Resources List</Link>
        </Menu.Item>
        <Menu.Item key='/contents/add'>
          <Link to='/contents/add'>Add Resource</Link>
        </Menu.Item>
      </Menu>
    );
  }

  analyticsMenu() {
    return (
      <Menu selectedKeys={[this.props.location.pathname]} theme='light'>
        <Menu.Item key='/analytics/summary'>
          <Link to='/analytics/summary'>Summary</Link>
        </Menu.Item>
      </Menu>
    );
  }

  companyMenu() {
    return (
      <Menu selectedKeys={[this.props.location.pathname]} theme='light'>
        <Menu.Item key='/company/list'>
          <Link to='/company/list'>List</Link>
        </Menu.Item>
        <Menu.Item key='/company/domain'>
          <Link to='/company/domain'>Domain</Link>
        </Menu.Item>
        <Menu.Item key='/company/module'>
          <Link to='/company/module'>Module</Link>
        </Menu.Item>
        <Menu.Item key='/company/role'>
          <Link to='/company/role'>Role</Link>
        </Menu.Item>
        <Menu.Item key='/company/usage'>
          <Link to='/company/usage'>Usage</Link>
        </Menu.Item>
      </Menu>
    );
  }

  userMenu() {
    return (
      <Menu selectedKeys={[this.props.location.pathname]} theme='light'>
        <Menu.Item key='/user/list'>
          <Link to='/user/list'>List</Link>
        </Menu.Item>
        <Menu.Item key='/user/role'>
          <Link to='/user/role'>Role</Link>
        </Menu.Item>
        <Menu.Item key='/user/group'>
          <Link to='/user/group'>Group</Link>
        </Menu.Item>
        <Menu.Item key='/user/assign'>
          <Link to='/user/assign'>Assign</Link>
        </Menu.Item>
      </Menu>
    );
  }

  profileMenu() {
    return (
      <Menu selectedKeys={[this.props.location.pathname]} theme='light'>
        <Menu.Item key='/profile/info'>
          <Link to='/profile/info'>Info</Link>
        </Menu.Item>
        <Menu.Item key='/profile/security'>
          <Link to='/profile/security'>Security</Link>
        </Menu.Item>
      </Menu>
    );
  }

  render() {
    console.log(this.props.selected_module)
    return (
      <Sider
        className={styles.SubMenu}
        theme='light'
        width={140}
      >
        {this[`${this.props.selected_module}Menu`]()}
      </Sider>
    );
  }
}

function mapStateToProps({ selected_module }) {
  return {
    selected_module
  };
};

export default withRouter(connect(mapStateToProps)(SubMenu));