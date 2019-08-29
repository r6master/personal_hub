import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;
const { Item, SubMenu } = Menu;

class Sidebar extends Component {
  handleSubMenuOpen() {
    const { pathname } = window.location;
    if (pathname.includes('/cms')) {
      return ['CMS'];
    } else if (pathname.includes('/maintenance')) {
      return ['Maintenance'];
    } else if (pathname.includes('/setting')) {
      return ['Setting'];
    } else {
      return ['CMS'];
    }
  };

  highlightMenuItem(menuItems) {
    const { pathname } = window.location;
    return menuItems.flatMap(({ menu }) => menu.map(({ key }) => `/${key}` === pathname ? key : null));
  };

  renderSidebar() {
    const { data } = this.props.current_user;
    const menuItems = [
      { portal: 'CMS', menu: [{ item: 'Scenario', key: 'cms/scenario' }, { item: 'Resource', key: 'cms/resource' }] },
      { portal: 'Maintenance', menu: [{ item: 'Service Log', key: 'maintenance/service' }] },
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
            defaultOpenKeys={this.handleSubMenuOpen()}
            defaultSelectedKeys={this.highlightMenuItem(menuItems)}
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