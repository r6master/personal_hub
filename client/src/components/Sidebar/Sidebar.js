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
    this.state = {
      collapsed: true,
      selectedMenu: ''
    };
    this.handleMenuClose = this.handleMenuClose.bind(this);
  }

  componentDidMount() {
    const module = localStorage.getItem('module');
    this.props.selectModule(module);
    this.handleModuleChange();
    this.handleRouteChange();
  }

  componentDidUpdate() {
    this.handleRouteChange();
  }

  handleMenuClose() {
    this.setState({ collapsed: true, selectedMenu: '' });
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

  renderSidebar() {
    if (this.state.collapsed) {
      return (
        <div className={styles.SidebarContainer}>
          <Sider
            defaultCollapsed
            theme='light'
          >
            <Menu
              className={styles.BasicMenu}
              mode='inline'
              theme='light'
            >
              <Menu.Item key='1'>
                {this.renderModuleIcon()}
                <span>{this.props.selected_module}</span>
              </Menu.Item>
              {BASIC_MENU.map(({ icon, id, title }, index) => (
                <Menu.Item
                  key={id}
                  onClick={() => this.setState({ collapsed: false, selectedMenu: title })}
                  style={{ position: 'absolute', bottom: index * 40 }}
                >
                  <Icon type={icon} />
                  <span>{title}</span>
                </Menu.Item>
              ))}
            </Menu>
          </Sider>
          <ModuleSubMenu />
        </div>
      );
    } else {
      return <SelectedMenu handleMenuClose={this.handleMenuClose} selectedMenu={this.state.selectedMenu} />;
    }
  }

  render() {
    return this.renderSidebar();
  }
}

function mapStateToProps({ selected_module }) {
  return {
    selected_module
  };
};

export default withRouter(connect(mapStateToProps, { selectModule })(Sidebar));