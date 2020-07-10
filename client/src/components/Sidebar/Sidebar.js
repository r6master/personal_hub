import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { AiOutlineProfile } from 'react-icons/ai';
import { FaChartLine, FaRegBuilding } from 'react-icons/fa';
import { FiPackage, FiUser } from 'react-icons/fi';
import { GrGroup, GrTasks } from 'react-icons/gr';
import { Avatar, Icon, Layout, Menu } from 'antd';
import { selectModule, openMenu, toggleDimmer } from '../../actions';
import SubMenu from './SubMenu';
import OpenedMenu from './OpenedMenu';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

const BASIC_MENU = [
  { id: 1, title: 'Notifications', icon: 'notification' },
  { id: 2, title: 'Modules', icon: 'appstore' },
  { id: 3, title: 'Setting', icon: 'setting' }
];

class Sidebar extends Component {
  componentDidMount() {
    this.handleUrlChange();
  }

  handleUrlChange() {
    this.props.selectModule(window.location.pathname, this.props.current_user.data.id);
    this.props.history.listen(location => {
      this.props.selectModule(location.pathname, this.props.current_user.data.id);
      this.props.openMenu('');
    });
  }

  renderModuleIcon() {
    if (this.props.selected_module === 'guide') return <GrTasks />;
    if (this.props.selected_module === 'group') return <GrGroup />;
    if (this.props.selected_module === 'report') return <GrTasks />;
    if (this.props.selected_module === 'resource') return <FiPackage />;
    if (this.props.selected_module === 'analytics') return <FaChartLine />;
    if (this.props.selected_module === 'company') return <FaRegBuilding />;
    if (this.props.selected_module === 'user') return <FiUser />;
    if (this.props.selected_module === 'profile') return <AiOutlineProfile />;
    return null;
  }

  renderBasicMenu() {
    return (
      <Menu
        className={styles.BasicMenu}
        mode='inline'
        theme='light'
      >
        <Menu.Item className={styles.ModuleIcon}>
          {this.renderModuleIcon()}
        </Menu.Item>
        {BASIC_MENU.map(({ icon, id, title }) => {
          if (title === 'Setting' && !this.props.current_user.data.is_system_admin && !this.props.current_user.data.is_company_admin) return null;
          return (
            <Menu.Item
              className={styles.BottomMenu}
              key={id}
              onClick={() => {
                this.props.openMenu(title);
                this.props.toggleDimmer(true);
              }}
            >
              <Icon type={icon} />
            </Menu.Item>
          );
        })}
        <Menu.Item
          className={styles.UserMenu}
          onClick={() => {
            this.props.openMenu('User');
            this.props.toggleDimmer(true);
          }}
        >
          <Avatar className={styles.UserAvatar} size='small'>
            {this.props.current_user.data.first_name.charAt(0)}{this.props.current_user.data.last_name.charAt(0)}
          </Avatar>
        </Menu.Item>
      </Menu>
    );
  }

  render() {
    return (
      <div className={styles.SidebarContainer}>
        <Sider
          defaultCollapsed
          className={styles.Sidebar}
          collapsed={!this.props.opened_menu}
          collapsedWidth={60}
          theme='light'
          width={200}
        >
          {!this.props.opened_menu ? this.renderBasicMenu() : <OpenedMenu />}
        </Sider>
        {!this.props.opened_menu && <SubMenu />}
      </div>
    );
  }
}

function mapStateToProps({ current_user, opened_menu, selected_module }) {
  return {
    current_user,
    opened_menu,
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule, openMenu, toggleDimmer })(Sidebar));