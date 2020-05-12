import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

class ModuleSubMenu extends Component {
  renderJobMenu() {
    return (
      <Menu selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/job/list'>
          <Link to='/job/list'>Job List</Link>
        </Menu.Item>
        <Menu.Item key='/job/create'>
          <Link to='/job/create'>Job Create</Link>
        </Menu.Item>
        <Menu.Item key='/job/assign'>
          <Link to='/job/assign'>Job Assign</Link>
        </Menu.Item>
      </Menu>
    );
  }

  renderCMSMenu() {
    return (
      <Menu selectedKeys={[`${this.props.location.pathname}`]} theme='light'>
        <Menu.Item key='/contents/list'>
          <Link to='/contents/list'>Contents List</Link>
        </Menu.Item>
        <Menu.Item key='/resources/list'>
          <Link to='/resources/list'>Resources List</Link>
        </Menu.Item>
        <Menu.Item key='/resources/add'>
          <Link to='/resources/add'>Add Resource</Link>
        </Menu.Item>
      </Menu>
    );
  }

  render() {
    return (
      <Sider
        className={styles.ModulesSubMenu}
        theme='light'
        width={150}
      >
        {this.props.selected_module === 'Job' && this.renderJobMenu()}
        {this.props.selected_module === 'CMS' && this.renderCMSMenu()}
      </Sider>
    );
  }
}

function mapStateToProps({ selected_module }) {
  return {
    selected_module
  };
};

export default withRouter(connect(mapStateToProps)(ModuleSubMenu));