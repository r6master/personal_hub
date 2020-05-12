// Component that wraps its child components in <Layout> so that contents are displayed normally with sidebar

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Layout } from 'antd';
import { selectModule } from '../../actions';
import styles from './AppLayout.module.css';

const { Content } = Layout;

class AppLayout extends Component {
  componentDidMount() {
    this.handleModuleChange();
    this.handleRouteChange();
  }

  componentDidUpdate() {
    this.handleRouteChange();
  }

  handleModuleChange() {
    if (window.location.pathname.includes('/contents')) return this.props.selectModule('CMS');
    if (window.location.pathname.includes('/job')) return this.props.selectModule('Job');
  }

  handleRouteChange() {
    this.props.history.listen(location => {
      if (location.pathname.includes('/contents')) return this.props.selectModule('CMS');
      if (location.pathname.includes('/job')) return this.props.selectModule('Job');
    });
  }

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

export default withRouter(connect(null, { selectModule })(AppLayout));