import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Icon, Layout, Menu } from 'antd';
import { selectModule } from '../../actions';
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
  constructor(props) {
    super(props);
    this.state = { openedMenu: '' };
    this.handleMenuClose = this.handleMenuClose.bind(this);
  }

  componentDidMount() {
    const module = localStorage.getItem('module');
    const menu = localStorage.getItem('menu');
    this.setState({ openedMenu: menu });
    this.props.selectModule(module);
    this.handleModuleChange();
    this.handleRouteChange();
  }

  componentDidUpdate() {
    this.handleRouteChange();
  }

  handleMenuClose() {
    localStorage.removeItem('menu');
    this.setState({ openedMenu: '' });
  }

  handleMenuOpen(title) {
    localStorage.setItem('menu', title);
    this.setState({ openedMenu: title });
  }

  handleModuleChange() {
    if (window.location.pathname.includes('/contents')) return this.props.selectModule('CMS');
    if (window.location.pathname.includes('/job')) return this.props.selectModule('Job');
  }

  handleRouteChange() {
    this.props.history.listen(location => {
      if (location.pathname.includes('/contents')) return this.props.selectModule('CMS');
      if (location.pathname.includes('/job')) return this.props.selectModule('Job');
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
            onClick={() => this.handleMenuOpen(title)}
            style={{ position: 'absolute', bottom: index * 40 }}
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
          className={this.state.openedMenu && styles.SelectedMenu}
          collapsed={!this.state.openedMenu}
          theme='light'
          width={230}
        >
          {!this.state.openedMenu ? this.renderBasicMenu() : <SelectedMenu handleMenuClose={this.handleMenuClose} openedMenu={this.state.openedMenu} />}
        </Sider>
        {!this.state.openedMenu && <ModuleSubMenu />}
      </div>
    );
  }
}

function mapStateToProps({ selected_module }) {
  return {
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule })(Sidebar));