import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Avatar, Layout, Button, Icon } from 'antd';
import styles from './Navbar.module.css';

const { Header } = Layout;

class Navbar extends Component {
  render() {
    return (
      <Header className='header'>
        <h1 className={styles.NavbarTitle}>{this.props.selected_module}</h1>
        <div className={styles.IconContainer}>
          <Icon
            type='table'
            className={styles.HomeButton}
            onClick={() => this.props.history.push('/home')}
          />
          <Avatar
            size='large'
            className={styles.Avatar}
            onClick={() => this.props.history.push('/profile')}
          >
            {this.props.current_user.data.first_name}
          </Avatar>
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