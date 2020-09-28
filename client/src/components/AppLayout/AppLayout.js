// Component that wraps its child components in <Layout> so that contents are displayed normally with sidebar

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Layout } from 'antd';
import { openMenu, toggleDimmer } from '../../actions';
import styles from './AppLayout.module.css';

const { Content } = Layout;

class AppLayout extends Component {
  constructor(props) {
    super(props);
    this.handleDimmerClick = this.handleDimmerClick.bind(this);
  }

  handleDimmerClick() {
    this.props.toggleDimmer(false);
    this.props.openMenu('');
  }

  render() {
    return (
      <Layout
        className={`${styles.Layout} ${
          this.props.current_user.data ? styles.LayoutWithSidebar : ''
        }`}
      >
        <div
          className={this.props.is_active ? styles.Dimmer : styles.DimmerHidden}
          onClick={this.handleDimmerClick}
        />
        <Content className={styles.Content}>{this.props.children}</Content>
      </Layout>
    );
  }
}

function mapStateToProps({ current_user, dimmer: { is_active } }) {
  return {
    is_active,
    current_user,
  };
}

export default connect(mapStateToProps, { openMenu, toggleDimmer })(AppLayout);
