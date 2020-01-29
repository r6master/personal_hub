// Component that wraps its child components in <Layout> so that contents are displayed normally with sidebar

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Layout } from 'antd';
import { selectModule } from '../../actions';
import styles from './ContentLayout.module.css';

const { Content } = Layout;

class ContentLayout extends Component {
  constructor(props) {
    super(props);
    this.handleModuleChange = this.handleModuleChange.bind(this);
    this.handleRouteChange = this.handleRouteChange.bind(this);
  }

  componentDidMount() {
    this.handleModuleChange();
    this.handleRouteChange();
  }

  componentDidUpdate() {
    this.handleRouteChange();
  }

  handleModuleChange() {
    if (window.location.pathname.includes('/contents')) {
      return this.props.selectModule('CMS');
    } else if (window.location.pathname.includes('/job')) {
      return this.props.selectModule('ToDo');
    } else if (window.location.pathname.includes('/maintenance')) {
      return this.props.selectModule('Maintenance');
    } else if (window.location.pathname.includes('/iot')) {
      return this.props.selectModule('IoT');
    } else if (window.location.pathname.includes('/setup')) {
      return this.props.selectModule('Setup');
    } else if (window.location.pathname.includes('/admin')) {
      return this.props.selectModule('System Admin');
    }
  }

  handleRouteChange() {
    this.props.history.listen(location => {
      if (location.pathname.includes('/contents')) {
        return this.props.selectModule('CMS');
      } else if (location.pathname.includes('/job')) {
        return this.props.selectModule('ToDo');
      } else if (location.pathname.includes('/maintenance')) {
        return this.props.selectModule('Maintenance');
      } else if (location.pathname.includes('/iot')) {
        return this.props.selectModule('IoT');
      } else if (location.pathname.includes('/setup')) {
        return this.props.selectModule('Setup');
      } else if (location.pathname.includes('/admin')) {
        return this.props.selectModule('System Admin');
      }
    });
  }

  render() {
    const style = window.location.pathname === '/' || window.location.pathname === '/home' ? { marginTop: 0 } : { marginTop: '64px' };

    return (
      <Layout className={styles.Layout}>
        <Content className={styles.Content} style={style}>
          {this.props.children}
        </Content>
      </Layout>
    );
  }
}

export default withRouter(connect(null, { selectModule })(ContentLayout));