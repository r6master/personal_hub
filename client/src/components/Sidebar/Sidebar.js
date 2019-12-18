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
    // const { data } = this.props.current_user;
    // const unique_invitation = data.invitation.filter((item, index, arr) => arr.findIndex(i => i.company_id === item.company_id) === index);
    const menuItems = [
      {
        portal: 'Contents',
        menu: [{ item: 'List', key: 'contents/list', icon: 'unordered-list' }]
      },
      {
        portal: 'Job',
        menu: [{ item: 'List', key: 'job/list', icon: 'unordered-list' }, { item: 'Create', key: 'job/create', icon: 'plus' }]
      },
      {
        portal: 'Maintenance',
        menu: [{ item: 'List', key: 'maintenance/list', icon: 'unordered-list' }, { item: 'Create', key: 'maintenance/create', icon: 'plus' }]
      },
      {
        portal: 'IoT',
        menu: [{ item: 'List', key: 'iot/list', icon: 'unordered-list' }]
      },
      {
        portal: 'Setup',
        menu: [{ item: 'Group', key: 'setup/group', icon: 'apartment' }, { item: 'Product', key: 'setup/product', icon: 'table' }, { item: 'Users', key: 'setup/users', icon: 'team' }]
      }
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