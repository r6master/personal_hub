import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Layout } from 'antd';
import styles from './Navbar.module.css';

const { Header } = Layout;

class Navbar extends Component {
  render() {
    return (
      <Header className={styles.Navbar}>
        <p className={styles.NavbarTitle}>{this.props.selected_menu}</p>
      </Header>
    );
  }
}

function mapStateToProps({ current_user, selected_menu }) {
  return {
    current_user,
    selected_menu
  };
};

export default withRouter(connect(mapStateToProps)(Navbar));