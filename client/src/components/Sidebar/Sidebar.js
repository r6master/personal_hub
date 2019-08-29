import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;
const { Item, SubMenu } = Menu;

class Sidebar extends Component {
  highlightSubMenu() {
    const { pathname } = window.location;
    if (pathname === '/contents') {
      return ['CMS'];
    } else if (pathname === '/log') {
      return ['Maintenance'];
    } else if (pathname === '/info') {
      return ['Setting'];
    } else {
      return ['CMS'];
    }
  };

  highlightMenuItem() {
    const { pathname } = window.location;
    if (pathname === '/contents') {
      return ['cms-scenario'];
    } else if (pathname === '/log') {
      return ['maint-service'];
    } else if (pathname === '/info') {
      return ['setting-company'];
    } else {
      return ['cms-scenario'];
    }
  };

  renderSidebar() {
    const { data } = this.props.current_user;
    const menuItems = [
      { portal: 'CMS', menu: [{ item: 'Scenario', key: 'cms/scenario' }, { item: 'Resource', key: 'cms/resource' }, { item: 'Admin', key: 'cms/admin' }] },
      { portal: 'Maintenance', menu: [{ item: 'Service Log', key: 'maintenance/service' }, { item: 'Admin', key: 'maintenance/admin' }] },
      { portal: 'Setting', menu: [{ item: 'Company', key: 'setting/company' }, { item: 'Group', key: 'setting/group' }, { item: 'Users', key: 'setting/users' }, { item: 'Profile', key: 'setting/profile' }] }
    ];

    // Only render sidebar component if user is authenticated
    if (data) {
      return (
        <Sider
          breakpoint='lg'
          collapsedWidth='0'
          className={styles.Sidebar}
        >
          <Menu
            mode='inline'
            defaultOpenKeys={this.highlightSubMenu()}
            defaultSelectedKeys={this.highlightMenuItem()}
            className={styles.SidebarMenu}
          >
            {menuItems.map(({ portal, menu }) => (
              <SubMenu
                key={portal}
                title={<span>{portal}</span>}
              >
                {menu.map(({ item, key }) => (
                  <Item key={key}>
                    <Link to={`/${key}`}>
                      <span>{item}</span>
                    </Link>
                  </Item>
                ))}
              </SubMenu>
            ))}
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