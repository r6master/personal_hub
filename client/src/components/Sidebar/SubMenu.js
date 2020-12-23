import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router-dom';
import axios from 'axios';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

class SubMenu extends Component {
  constructor(props) {
    super(props);
    this.state = { selectedMenu: null };
    this.isCompanyAdmin = this.props.current_user.data.is_company_admin;
    this.isSystemAdmin = this.props.current_user.data.is_system_admin;
    this.handleMenuClick = this.handleMenuClick.bind(this);
  }

  componentDidMount() {
    this.setState({ selectedMenu: this.props.location.pathname });
  }

  componentDidUpdate(prevProps) {
    if (prevProps.selected_module !== this.props.selected_module) {
      this.setState({ selectedMenu: this.props.location.pathname });
    }
    if (prevProps.location !== this.props.location) {
      this.setState({ selectedMenu: this.props.location.pathname });
    }
  }

  handleMenuClick(url) {
    this.setState({ selectedMenu: url });
  }

  render() {
    return (
      <Sider className={styles.SubMenu} width={180}>
        <Menu
          className={styles.SubMenuItem}
          selectedKeys={[this.state.selectedMenu]}
        >
          {this.props.submenus.map(({ id, name, submenus, url }) => {
            if (submenus.length > 0) {
              return (
                <Menu.ItemGroup title={name} key={id}>
                  {submenus.map(({ id, name, url }) =>
                    url ? (
                      <Menu.Item
                        key={url}
                        onClick={() => this.handleMenuClick(url)}
                      >
                        <Link to={url}>{name}</Link>
                      </Menu.Item>
                    ) : (
                      <Menu.Item
                        key={id}
                        onClick={() => this.handleMenuClick(url)}
                      >
                        {name}
                      </Menu.Item>
                    )
                  )}
                </Menu.ItemGroup>
              );
            }

            if (name === 'Logout') {
              return (
                <Menu.Item
                  key={id}
                  onClick={async () => {
                    await axios.get('/api/logout');
                    localStorage.setItem('token', '');
                    window.location.href = '/';
                  }}
                >
                  <span>Logout</span>
                </Menu.Item>
              );
            }

            if (url) {
              return (
                <Menu.Item key={url} onClick={() => this.handleMenuClick(url)}>
                  <Link to={url}>{name}</Link>
                </Menu.Item>
              );
            } else {
              return (
                <Menu.Item key={id} onClick={() => this.handleMenuClick(url)}>
                  {name}
                </Menu.Item>
              );
            }
          })}
        </Menu>
      </Sider>
    );
  }
}

function mapStateToProps({ menu, current_user, selected_module }) {
  return {
    current_user,
    selected_module,
    submenus: menu.data
      .filter(
        ({ feature_name, type }) =>
          feature_name === selected_module && type !== 'BUTTON'
      )
      .flatMap(({ submenus }) => submenus),
  };
}

export default withRouter(connect(mapStateToProps)(SubMenu));
