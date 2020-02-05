import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Avatar, Layout, Icon, Popover } from 'antd';
import Profile from '../Profile';
import styles from './Navbar.module.css';

const { Header } = Layout;

class Navbar extends Component {
  constructor(props) {
    super(props);
    this.renderSetupIcon = this.renderSetupIcon.bind(this);
    this.renderAvatar = this.renderAvatar.bind(this);
    this.renderMenuIcon = this.renderMenuIcon.bind(this);
  }

  renderSetupIcon() {
    if (this.props.current_user.data.is_admin) {
      return (
        <Icon
          type='setting'
          className={styles.SetupButton}
          onClick={() => this.props.history.push('/admin/company')}
        />
      );
    }

    return null;
  }

  renderAvatar() {
    if (this.props.current_user.data.first_name) {
      return (
        <Avatar
          size='large'
          className={styles.Avatar}
        >
          {this.props.current_user.data.first_name.charAt(0)}
        </Avatar>
      );
    }

    return null;
  }

  renderMenuIcon() {
    if (this.props.selected_module === 'System Admin') {
      return (
        <Popover
          align={{ offset: [0, 7] }}
          placement='bottomRight'
          trigger='click'
          content={(
            <div>
              <p
                className={styles.MenuItem}
                onClick={() => this.props.history.push('/contents/list')}
              >
                <Icon type='table' /> Contents
              </p>
              <p
                className={styles.MenuItem}
                onClick={() => this.props.history.push('/iot/list')}
              >
                <Icon type='cluster' /> IoT
              </p>
              <p
                className={styles.MenuItem}
                onClick={() => this.props.history.push('/maintenance/list')}
              >
                <Icon type='tool' /> Maintenance
              </p>
              <p
                className={styles.MenuItem}
                onClick={() => this.props.history.push('/job/list')}
              >
                <Icon type='alert' /> Job
              </p>
            </div>
          )}
        >
          <Icon
            type='appstore'
            className={styles.HomeButton}
          />
        </Popover>
      );
    }

    return (
      <Icon
        type='appstore'
        className={styles.HomeButton}
        onClick={() => this.props.history.push('/home')}
      />
    );
  }

  render() {
    return (
      <Header className={styles.Navbar}>
        <h1 className={styles.NavbarTitle}>{this.props.selected_module}</h1>
        <div className={styles.IconContainer}>
          {this.renderSetupIcon()}
          {this.renderMenuIcon()}
          <Popover
            align={{ offset: [0, 5] }}
            placement='bottomRight'
            trigger='click'
            content={<Profile />}
          >
            {this.renderAvatar()}
          </Popover>
        </div>
      </Header>
    );
  }
}

function mapStateToProps({ current_user, selected_module }) {
  return {
    current_user,
    selected_module
  };
};

export default withRouter(connect(mapStateToProps)(Navbar));