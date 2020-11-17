import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, Redirect, withRouter } from 'react-router-dom';
import axios from 'axios';
import { Layout, Menu } from 'antd';
import styles from './Sidebar.module.css';

const { Sider } = Layout;

class SubMenu extends Component {
  constructor(props) {
    super(props);
    this.isCompanyAdmin = this.props.current_user.data.is_company_admin;
    this.isSystemAdmin = this.props.current_user.data.is_system_admin;
  }
  guideMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item className={styles.SubMenuMenuItem} key='/guide/list'>
          <Link to='/guide/list'>Guide List</Link>
        </Menu.Item>
        <Menu.Item key='/guide/create'>
          <Link to='/guide/create'>Create Guide</Link>
        </Menu.Item>
        {(this.isCompanyAdmin || this.isSystemAdmin) && (
          <Menu.Item key='/guide/assign'>
            <Link to='/guide/assign'>Assign Guide</Link>
          </Menu.Item>
        )}
        <Menu.Item key='/guide/my'>
          <Link to='/guide/my'>My Job</Link>
        </Menu.Item>
        <Menu.Item key='/report/list'>
          <Link to='/report/list'>Report</Link>
        </Menu.Item>
      </Menu>
    );
  }

  reportMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item key='/guide/list'>
          <Link to='/guide/list'>Guide List</Link>
        </Menu.Item>
        <Menu.Item key='/guide/create'>
          <Link to='/guide/create'>Create Guide</Link>
        </Menu.Item>
        {(this.isCompanyAdmin || this.isSystemAdmin) && (
          <Menu.Item key='/guide/assign'>
            <Link to='/guide/assign'>Assign Guide</Link>
          </Menu.Item>
        )}
        <Menu.Item key='/guide/my'>
          <Link to='/guide/my'>My Job</Link>
        </Menu.Item>
        <Menu.Item key='/report/list'>
          <Link to='/report/list'>Report</Link>
        </Menu.Item>
      </Menu>
    );
  }

  resourceMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item key='/resource/list'>
          <Link to='/resource/list'>Resource</Link>
        </Menu.Item>
      </Menu>
    );
  }

  analyticsMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        {(this.isCompanyAdmin || this.isSystemAdmin) && (
          <Menu.Item key='/analytics/job_summary'>
            <Link to='/analytics/job_summary'>Job Summary</Link>
          </Menu.Item>
        )}
        {(this.isCompanyAdmin || this.isSystemAdmin) && (
          <Menu.Item key='/analytics/abnormal'>
            <Link to='/analytics/abnormal'>Abnormal Report</Link>
          </Menu.Item>
        )}
        {(this.isCompanyAdmin || this.isSystemAdmin) && (
          <Menu.Item key='/analytics/learn'>
            <Link to='/analytics/learn'>Learn Report</Link>
          </Menu.Item>
        )}
        {!this.isCompanyAdmin && !this.isSystemAdmin && (
          <Menu.Item key='/analytics/my_job_summary'>
            <Link to='/analytics/my_job_summary'>My Job Summary</Link>
          </Menu.Item>
        )}
      </Menu>
    );
  }

  companyMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item key='/company/list'>
          <Link to='/company/list'>Company</Link>
        </Menu.Item>
        <Menu.Item key='/company/domain'>
          <Link to='/company/domain'>Domain</Link>
        </Menu.Item>
        {this.props.current_user.data.is_system_admin && (
          <Menu.Item key='/company/module'>
            <Link to='/company/module'>Module</Link>
          </Menu.Item>
        )}
        <Menu.Item key='/company/permission'>
          <Link to='/company/permission'>Permission</Link>
        </Menu.Item>
      </Menu>
    );
  }

  groupMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item key='/group/list'>
          <Link to='/group/list'>Group</Link>
        </Menu.Item>
        <Menu.Item key='/group/info'>
          <Link to='/group/info'>Info</Link>
        </Menu.Item>
        <Menu.Item key='/group/status'>
          <Link to='/group/status'>Status</Link>
        </Menu.Item>
      </Menu>
    );
  }

  userMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item key='/user/list'>
          <Link to='/user/list'>User</Link>
        </Menu.Item>
        <Menu.Item key='/user/assign'>
          <Link to='/user/assign'>Assign to group</Link>
        </Menu.Item>
      </Menu>
    );
  }

  profileMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item key='/profile/info'>
          <Link to='/profile/info'>Profile</Link>
        </Menu.Item>
        <Menu.Item key='/profile/security'>
          <Link to='/profile/security'>Security</Link>
        </Menu.Item>
        <Menu.Item
          onClick={async () => {
            await axios.get('/api/logout');
            localStorage.setItem('token', '');
            window.location.href = '/';
          }}
        >
          <span>Logout</span>
        </Menu.Item>
      </Menu>
    );
  }

  usageMenu() {
    return (
      <Menu
        className={styles.SubMenuItem}
        selectedKeys={[this.props.location.pathname]}
        theme='light'
      >
        <Menu.Item key='/usage/summary'>
          <Link to='/usage/summary'>Usage</Link>
        </Menu.Item>
      </Menu>
    );
  }

  render() {
    return (
      <Sider className={styles.SubMenu} width={140}>
        {this[`${this.props.selected_module}Menu`] ? (
          this[`${this.props.selected_module}Menu`]()
        ) : (
          <Redirect to='/' />
        )}
      </Sider>
    );
  }
}

function mapStateToProps({ current_user, selected_module }) {
  return {
    current_user,
    selected_module,
  };
}

export default withRouter(connect(mapStateToProps)(SubMenu));
