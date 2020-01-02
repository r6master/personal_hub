import React, { Component } from 'react';
import { Link, withRouter } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu, Icon } from 'antd';
import { fetchCurrentUserData } from '../../actions';
import styles from './Sidebar.module.css';

const { Sider } = Layout;
const { Item, SubMenu } = Menu;
const MENU = [
  {
    portal: 'Contents',
    icon: 'table',
    menu: [{ item: 'List', key: 'contents/list' }]
  },
  {
    portal: 'Job',
    icon: 'alert',
    menu: [{ item: 'List', key: 'job/list' }, { item: 'Create', key: 'job/create' }]
  },
  {
    portal: 'Maintenance',
    icon: 'tool',
    menu: [{ item: 'List', key: 'maintenance/list' }, { item: 'Create', key: 'maintenance/create' }]
  },
  {
    portal: 'IoT',
    icon: 'cluster',
    menu: [{ item: 'List', key: 'iot/list' }]
  },
  {
    portal: 'Setup',
    icon: 'setting',
    menu: [{ item: 'Group', key: 'setup/group' }, { item: 'Product', key: 'setup/product' }, { item: 'Users', key: 'setup/users' }]
  }
];

class Sidebar extends Component {
  handleSubMenuOpen() {
    const { pathname } = window.location;
    if (pathname.includes('/contents')) {
      return ['Contents'];
    } else if (pathname.includes('/job')) {
      return ['Job'];
    } else if (pathname.includes('/maintenance')) {
      return ['Maintenance'];
    } else if (pathname.includes('/iot')) {
      return ['IoT'];
    } else if (pathname.includes('/setup')) {
      return ['Setup'];
    } else {
      return ['Contents'];
    }
  }

  highlightMenuItem(menuItems) {
    const { pathname } = this.props.location;
    return menuItems.map(({ menu }) => menu.map(({ key }) => `/${key}` === pathname ? key : null)).reduce((acc, curr) => acc.concat(curr), []);
  }

  renderSidebar() {
    return (
      <Sider
        breakpoint='lg'
        collapsedWidth='0'
        className={styles.Sidebar}
      >
        <Menu
          mode='inline'
          className={styles.SidebarMenu}
          defaultOpenKeys={this.handleSubMenuOpen()}
          selectedKeys={this.highlightMenuItem(MENU)}
        >
          {MENU.map(({ portal, menu, icon }) => (
            <SubMenu
              key={portal}
              title={
                <span>
                  <Icon type={icon} />
                  <span>{portal}</span>
                </span>
              }
            >
              {menu.map(({ item, key }) => {
                return (
                  <Item key={key}>
                    <Link to={`/${key}`}>
                      <span>{item}</span>
                    </Link>
                  </Item>
                );
              })}
            </SubMenu>
          ))}
        </Menu>
      </Sider>
    );
  }

  render() {
    return this.renderSidebar();
  }
};

function mapStateToProps({ current_user, selected_module }) {
  return {
    current_user,
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { fetchCurrentUserData })(Sidebar));