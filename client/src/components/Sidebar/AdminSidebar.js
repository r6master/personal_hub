import React, { Component } from 'react';
import { Link, withRouter } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu, Icon } from 'antd';
import { fetchCurrentUserData } from '../../actions';
import styles from './Sidebar.module.css';

const { Sider } = Layout;
const { Item } = Menu;
const ADMIN_MENU = [
  {
    portal: 'Company',
    icon: 'build',
    link: '/admin/company'
  },
  {
    portal: 'Group',
    icon: 'team',
    link: '/admin/group'
  },
  {
    portal: 'Product',
    icon: 'table',
    link: '/admin/product'
  },
  {
    portal: 'Users',
    icon: 'user',
    link: '/admin/users'
  }
];

class Sidebar extends Component {
  highlightAdminMenuItem(menuItems) {
    const { pathname } = this.props.location;
    return menuItems.map(({ portal, link }) => link === pathname ? portal : null);
  }

  renderAdminSidebarMenu() {
    return ADMIN_MENU.map(({ portal, icon, link }) => (
      <Item key={portal}>
        <Link to={link}>
          <Icon type={icon} />
          <span>{portal}</span>
        </Link>
      </Item>
    ));
  }

  renderAdminSidebar() {
    if (this.props.current_user.data.role === 'ADMIN') {
      return (
        <Sider
          breakpoint='lg'
          collapsedWidth='0'
          className={styles.Sidebar}
        >
          <Menu
            mode='inline'
            className={styles.SidebarMenu}
            selectedKeys={this.highlightAdminMenuItem(ADMIN_MENU)}
          >
            {this.renderAdminSidebarMenu()}
          </Menu>
        </Sider>
      );
    }

    return null;
  }

  render() {
    return this.renderAdminSidebar();
  }
};

function mapStateToProps({ current_user, selected_module }) {
  return {
    current_user,
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { fetchCurrentUserData })(Sidebar));