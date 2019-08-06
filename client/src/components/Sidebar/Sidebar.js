import React, { Component, Fragment } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

class Sidebar extends Component {
  highlightMenu() {
    const { pathname } = window.location;
    if (pathname.includes('/home')) {
      return ['0'];
    } else if (pathname.includes('/liked_movies')) {
      return ['1'];
    } else if (pathname.includes('/search')) {
      return ['2'];
    } else {
      return ['0'];
    }
  };

  renderSidebar() {
    const { data } = this.props.current_user;
    const menuItems = [
      { path: 'contents', icon: 'file', text: 'Contents Management' },
      { path: 'log', icon: 'form', text: 'Log Management' },
      { path: 'info', icon: 'info', text: 'Info Management' },
      { path: 'user', icon: 'user', text: 'User Management' }
    ];

    if (data) {
      return (
        <Sider breakpoint='xl' collapsedWidth='0' className={styles.Sidebar}>
          <Menu mode='inline' theme='dark' defaultSelectedKeys={this.highlightMenu()} className={styles.SidebarMenu}>
            {menuItems.map(({ path, icon, text }, i) => {
              return (
                <Menu.Item key={i}>
                  <Link to={`/${path}`}>
                    <span className={styles.MenuText}>{text}</span>
                  </Link>
                </Menu.Item>
              );
            })}
          </Menu>
        </Sider>
      );
    } else {
      return null;
    }
  }

  render() {
    return <Fragment>{this.renderSidebar()}</Fragment>;
  }
};

function mapStateToProps({ current_user }) {
  return { current_user };
};

export default connect(mapStateToProps, null)(Sidebar);