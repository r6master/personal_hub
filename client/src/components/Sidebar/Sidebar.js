import React, { Component } from 'react';
import { Link, withRouter } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu, Icon, notification } from 'antd';
import { fetchCurrentUserData, saveWebsocketData, selectModule } from '../../actions';
import styles from './Sidebar.module.css';

const { Sider } = Layout;
const { Item, SubMenu } = Menu;

class Sidebar extends Component {
  async componentDidMount() {
    await this.props.saveWebsocketData();
    this.props.socket.emit('login', { user_id: this.props.current_user.data.id });
    this.handleRouteChange();
    this.handleReceiveInvitation();
    this.handleAcceptInvitation();
    this.handleDeclineInvitation();
    this.handleRoleChange();
    this.handleUserRemovedFromCompany();
  }

  componentWillUnmount() {
    this.props.socket.disconnect();
  }

  handleRouteChange() {
    this.props.history.listen(location => {
      if (location.pathname.includes('/contents')) {
        return this.props.selectModule('Contents Manager');
      } else if (location.pathname.includes('/job')) {
        return this.props.selectModule('Job Manager');
      } else if (location.pathname.includes('/maintenance')) {
        return this.props.selectModule('Maintenance Manager');
      } else if (location.pathname.includes('/iot')) {
        return this.props.selectModule('IoT Manager');
      } else if (location.pathname.includes('/setup')) {
        return this.props.selectModule('Setup');
      }
    });
  }

  handleReceiveInvitation() {
    this.props.socket.on('receive invitation', ({ manager_name }) => {
      notification.info({
        message: 'New invitation',
        description: `You have an invitation from ${manager_name}. Check your pending invitations under profile`,
        duration: 0
      });

      return this.props.fetchCurrentUserData();
    });
  }

  handleAcceptInvitation() {
    this.props.socket.on('invitation accepted', ({ first_name }) => {
      notification.info({
        message: 'Invitation accepted',
        description: `${first_name} has accepted your invitation`,
        duration: 0
      });
    });
  }

  handleDeclineInvitation() {
    this.props.socket.on('invitation declined', ({ first_name }) => {
      notification.warning({
        message: 'Invitation declined',
        description: `${first_name} has declined your invitation`,
        duration: 0
      });
    });
  }

  handleUserRemovedFromCompany() {
    this.props.socket.on('user removed', () => {
      notification.warning({
        message: 'Removed from company',
        description: 'You have been removed from the company',
        duration: 0
      });

      return this.props.fetchCurrentUserData();
    });
  }

  handleRoleChange() {
    this.props.socket.on('role changed', ({ role }) => {
      notification.info({
        message: 'Role updated',
        description: `Your role has been changed to ${role}`,
        duration: 0
      });

      return this.props.fetchCurrentUserData();
    });
  }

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
    const { pathname } = window.location;
    return menuItems.map(({ menu }) => menu.map(({ key }) => `/${key}` === pathname ? key : null)).reduce((acc, curr) => acc.concat(curr), []);
  }

  renderSidebar() {
    const menuItems = [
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
          defaultSelectedKeys={this.highlightMenuItem(menuItems)}
        >
          {menuItems.map(({ portal, menu, icon }) => (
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
    return (
      <>
        {this.renderSidebar()}
      </>
    );
  }
};

function mapStateToProps({ current_user, socket }) {
  return {
    current_user,
    socket
  };
};

export default withRouter(connect(mapStateToProps, { fetchCurrentUserData, saveWebsocketData, selectModule })(Sidebar));