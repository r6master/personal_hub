// Component that wraps its child components in <Layout> so that contents are displayed normally with sidebar

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Layout } from 'antd';
import { openMenu, toggleDimmer } from '../../actions';
import styles from './AppLayout.module.css';

const { Content } = Layout;

class AppLayout extends Component {
  render() {
    return (
      <Layout className={styles.Layout}>
        <div
          className={this.props.is_active ? styles.Dimmer : styles.DimmerHidden}
          onClick={() => {
            this.props.toggleDimmer(false);
            this.props.openMenu('');
          }}
        />
        <Content className={styles.Content}>
          {this.props.children}
        </Content>
      </Layout>
    );
  }
}

function mapStateToProps({ dimmer: { is_active } }) {
  return {
    is_active
  };
};

export default connect(mapStateToProps, { openMenu, toggleDimmer })(AppLayout);