// Component that wraps its child components in <Layout> so that contents are displayed normally with sidebar

import React, { Component } from 'react';
import { Layout } from 'antd';
import styles from './AppLayout.module.css';

const { Content } = Layout;

class AppLayout extends Component {
  render() {
    return (
      <Layout>
        <Content className={styles.Content}>
          {this.props.children}
        </Content>
      </Layout>
    );
  }
}

export default AppLayout;