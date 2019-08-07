import React, { Component } from 'react';
import { Layout } from 'antd';
import styles from './ContentLayout.module.css';
const { Content } = Layout;

class ContentLayout extends Component {
  render() {
    return (
      <Layout className={styles.Layout}>
        <Content className={styles.Content}>
          {this.props.children}
        </Content>
      </Layout>
    );
  }
}

export default ContentLayout;