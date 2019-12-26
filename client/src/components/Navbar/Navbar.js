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

  render() {
    return (
      <Header className={styles.Navbar}>
        <h1 className={styles.NavbarTitle}>{this.props.selected_module}</h1>
        <div className={styles.IconContainer}>
          {this.renderSetupIcon()}
          <Icon
            type='appstore'
            className={styles.HomeButton}
            onClick={() => this.props.history.push('/home')}
          />
          <Popover
            trigger='click'
            placement='bottomRight'
            content={<Profile />}
          >
            <Avatar
              size='large'
              className={styles.Avatar}
            >
              {this.props.current_user.data.first_name.charAt(0)}
            </Avatar>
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