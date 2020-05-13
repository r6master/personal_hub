import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Icon, Layout, Menu } from 'antd';
import { selectModule, selectOpenedMenu } from '../../actions';
import ModuleSubMenu from './ModuleSubMenu';
import SelectedMenu from './SelectedMenu';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

const BASIC_MENU = [
  { id: 2, title: 'User', icon: 'user' },
  { id: 3, title: 'Setting', icon: 'setting' },
  { id: 4, title: 'Modules', icon: 'appstore' },
  { id: 5, title: 'Notifications', icon: 'notification' }
];

class Sidebar extends Component {
  componentDidMount() {
    const menu = localStorage.getItem('menu');
    const module = localStorage.getItem('module');
    this.props.selectOpenedMenu(menu);
    this.props.selectModule(module);
    this.handleModuleChange();
    this.handleRouteChange();
  }

  componentDidUpdate() {
    this.handleRouteChange();
  }

  handleModuleChange() {
    if (window.location.pathname.includes('/contents')) {
      this.props.selectModule('CMS');
      this.props.selectOpenedMenu('');
    };
    if (window.location.pathname.includes('/job')) {
      this.props.selectModule('Job')
      this.props.selectOpenedMenu('');
    };
    if (window.location.pathname.includes('/setting')) return this.props.selectOpenedMenu('Setting');
    if (window.location.pathname.includes('/profile')) return this.props.selectOpenedMenu('User');
  }

  handleRouteChange() {
    this.props.history.listen(location => {
      if (location.pathname.includes('/contents')) {
        this.props.selectModule('CMS');
        this.props.selectOpenedMenu('');
      };
      if (location.pathname.includes('/job')) {
        this.props.selectModule('Job')
        this.props.selectOpenedMenu('');
      };
      if (location.pathname.includes('/setting')) return this.props.selectOpenedMenu('Setting');
      if (location.pathname.includes('/profile')) return this.props.selectOpenedMenu('User');
    });
  }

  renderModuleIcon() {
    let type;
    if (this.props.selected_module === 'Job') type = 'alert';
    if (this.props.selected_module === 'CMS') type = 'file';
    if (this.props.selected_module === 'Analytics') type = 'line-chart';

    return <Icon type={type} />;
  }

  renderBasicMenu() {
    return (
      <Menu
        className={styles.BasicMenu}
        mode='inline'
        theme='light'
      >
        <Menu.Item className={styles.ModuleIcon} key='1'>
          {this.renderModuleIcon()}
          <span>{this.props.selected_module}</span>
        </Menu.Item>
        {BASIC_MENU.map(({ icon, id, title }, index) => (
          <Menu.Item
            key={id}
            onClick={() => this.props.selectOpenedMenu(title)}
            style={{ position: 'absolute', bottom: (index * 40) }}
          >
            <Icon type={icon} />
            <span>{title}</span>
          </Menu.Item>
        ))}
      </Menu>
    );
  }

  render() {
    return (
      <div className={styles.SidebarContainer}>
        <Sider
          defaultCollapsed
          className={this.props.opened_menu ? styles.SelectedMenu : styles.Sidebar}
          collapsed={!this.props.opened_menu}
          theme='light'
          width={230}
        >
          {!this.props.opened_menu ? this.renderBasicMenu() : <SelectedMenu />}
        </Sider>
        {!this.props.opened_menu && <ModuleSubMenu />}
      </div>
    );
  }
}

function mapStateToProps({ opened_menu, selected_module }) {
  return {
    opened_menu,
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule, selectOpenedMenu })(Sidebar));