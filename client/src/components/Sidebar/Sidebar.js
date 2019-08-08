import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

class Sidebar extends Component {
  highlightMenu() {
    const { pathname } = window.location;
    if (pathname === '/contents') {
      return ['0'];
    } else if (pathname === '/log') {
      return ['1'];
    } else if (pathname === '/info') {
      return ['2'];
    } else if (pathname === '/user') {
      return ['3'];
    } else {
      return ['0'];
    }
  };

  renderSidebar() {
    const { data } = this.props.current_user;
    const menuItems = [
      { path: 'contents', text: 'Contents Management' },
      { path: 'log', text: 'Log Management' },
      { path: 'info', text: 'Info Management' },
      { path: 'user', text: 'User Management' }
    ];

    // Only render sidebar component if user is authenticated
    if (data) {
      return (
        <Sider breakpoint='lg' collapsedWidth='0' className={styles.Sidebar}>
          <Menu mode='inline' defaultSelectedKeys={this.highlightMenu()} className={styles.SidebarMenu}>
            {menuItems.map(({ path, text }, i) => {
              return (
                <Menu.Item key={i}>
                  <Link to={`/${path}`}>
                    <span>{text}</span>
                  </Link>
                </Menu.Item>
              );
            })}
          </Menu>
        </Sider>
      );
    }

    return null;
  }

  render() {
    return (
      <>
        {this.renderSidebar()}
      </>
    );
  }
};

function mapStateToProps({ current_user }) {
  return { current_user };
};

export default connect(mapStateToProps, null)(Sidebar);