// Component that wraps its child components in <Layout> so that contents are displayed normally with sidebar

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Layout } from 'antd';
import styles from './AppLayout.module.css';

const { Content } = Layout;

class AppLayout extends Component {
  render() {
    return (
      <Layout className={styles.Layout}>
        <Content className={styles.Content}>{this.props.children}</Content>
      </Layout>
    );
  }
}

function mapStateToProps({ current_user }) {
  return { current_user };
}

export default connect(mapStateToProps)(AppLayout);
