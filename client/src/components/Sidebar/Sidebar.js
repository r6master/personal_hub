import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu, Icon, Badge, notification } from 'antd';
import { fetchCurrentUserData } from '../../actions';

const { Sider } = Layout;
const { Item, SubMenu } = Menu;

class Sidebar extends Component {
  componentDidUpdate(prevProps) {
    const { data } = this.props.current_user;

    if (data.company_id !== prevProps.current_user.data.company_id) {
      this.handleUserRemovedFromCompany();
    }

    if (prevProps.current_user.data === '' && data.invitation) {
      this.receiveInvitation();
    }

    if (data.invitation && prevProps.current_user.data.invitation) {
      if (data.invitation.length !== prevProps.current_user.data.invitation.length) {
        this.receiveInvitation();
      }
    }
  }

  receiveInvitation() {
    const { current_user: { data: { role } }, socket } = this.props;
    if (role === 'MANAGER' || role === 'ADMIN') {
      return null;
    }

    if (socket.length === 0) {
      return null;
    }

    return socket.on('receive invitation', ({ manager_name }) => {
      notification.info({
        message: 'New invitation',
        description: `You have an invitation from ${manager_name}. Refresh your pending invitations under profile`,
        duration: 0
      });
    });
  }

  handleUserRemovedFromCompany() {
    const { current_user: { data: { role } }, socket } = this.props;
    if (role === 'MANAGER' || role === 'ADMIN') {
      return null;
    }

    if (socket.length === 0) {
      return null;
    }

    return socket.on('user removed', () => {
      notification.warning({
        message: 'Removed from company',
        description: 'You have been removed from the company',
        duration: 0
      });
      this.props.fetchCurrentUserData();
    });
  }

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
  }

  highlightMenuItem(menuItems) {
    const { pathname } = window.location;
    return menuItems.flatMap(({ menu }) => menu.map(({ key }) => `/${key}` === pathname ? key : null));
  }

  renderSidebar() {
    const { data } = this.props.current_user;
    const menuItems = [
      { portal: 'CMS', menu: [{ item: 'Scenario', key: 'cms/scenario', icon: 'file-zip' }, { item: 'Resource', key: 'cms/resource', icon: 'file-zip' }] },
      { portal: 'Maintenance', menu: [{ item: 'Service Log', key: 'maintenance/service', icon: 'customer-service' }] },
      { portal: 'Setting', menu: [{ item: 'Company', key: 'setting/company', icon: 'apartment' }, { item: 'Group', key: 'setting/group', icon: 'team' }, { item: 'Users', key: 'setting/users', icon: 'user' }, { item: 'Profile', key: 'setting/profile', icon: 'profile' }] }
    ];

    // Only render sidebar component if user is authenticated
    if (data) {
      const unique_invitation = data.invitation.filter((item, index, arr) => arr.findIndex(i => i.company_id === item.company_id) === index);

      return (
        <Sider
          breakpoint='lg'
          collapsedWidth='0'
        >
          <Menu
            mode='inline'
            theme='dark'
            defaultOpenKeys={this.handleSubMenuOpen()}
            defaultSelectedKeys={this.highlightMenuItem(menuItems)}
          >
            {menuItems.map(({ portal, menu }) => (
              <SubMenu
                key={portal}
                title={<span>{portal}</span>}
              >
                {menu.map(({ item, key, icon }) => {
                  if (key === 'setting/profile') {
                    return (
                      <Item key={key}>
                        <Link to={`/${key}`}>
                          <Badge count={unique_invitation.length} offset={[15, 0]}>
                            <Icon type={icon} />
                            <span>{item}</span>
                          </Badge>
                        </Link>
                      </Item>
                    );
                  } else {
                    return (
                      <Item key={key}>
                        <Link to={`/${key}`}>
                          <Icon type={icon} />
                          <span>{item}</span>
                        </Link>
                      </Item>
                    );
                  }
                })}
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

function mapStateToProps({ current_user, socket }) {
  return { current_user, socket };
};

export default connect(mapStateToProps, { fetchCurrentUserData })(Sidebar);