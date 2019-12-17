import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Layout, Menu, Icon, Badge, notification } from 'antd';
import { fetchCurrentUserData, saveWebsocketData } from '../../actions';

const { Sider } = Layout;
const { Item, SubMenu } = Menu;

class Sidebar extends Component {
  async componentDidMount() {
    await this.props.saveWebsocketData();
    this.props.socket.emit('login', { user_id: this.props.current_user.data.id });
    this.handleReceiveInvitation();
    this.handleAcceptInvitation();
    this.handleDeclineInvitation();
    this.handleRoleChange();
    this.handleUserRemovedFromCompany();
  }

  componentWillUnmount() {
    this.props.socket.disconnect();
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
    return menuItems.map(({ menu }) => menu.map(({ key }) => `/${key}` === pathname ? key : null)).reduce((acc, curr) => acc.concat(curr), []);
  }

  renderSidebar() {
    // const { data } = this.props.current_user;
    // const unique_invitation = data.invitation.filter((item, index, arr) => arr.findIndex(i => i.company_id === item.company_id) === index);
    const menuItems = [
      { portal: 'CMS', menu: [{ item: 'Scenario', key: 'cms/scenario', icon: 'file-zip' }, { item: 'Resource', key: 'cms/resource', icon: 'file-zip' }] },
      { portal: 'Maintenance', menu: [{ item: 'Service Log', key: 'maintenance/service', icon: 'customer-service' }] },
      { portal: 'Setting', menu: [{ item: 'Company', key: 'setting/company', icon: 'apartment' }, { item: 'Group', key: 'setting/group', icon: 'team' }, { item: 'Users', key: 'setting/users', icon: 'user' }, { item: 'Profile', key: 'setting/profile', icon: 'profile' }] }
    ];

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
                        {/* <Badge count={unique_invitation.length} offset={[15, 0]}> */}
                        <Icon type={icon} />
                        <span>{item}</span>
                        {/* </Badge> */}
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

export default connect(mapStateToProps, { fetchCurrentUserData, saveWebsocketData })(Sidebar);