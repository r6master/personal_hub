// Component that wraps its child components in <Layout> so that contents are displayed normally with sidebar

import React, { Component } from 'react';
import { connect } from 'react-redux';
import styles from './AppLayout.module.css';

class AppLayout extends Component {
    render() {
        return <section className={styles.Layout}>{this.props.children}</section>;
    }
}

function mapStateToProps({ current_user }) {
    return { current_user };
}

export default connect(mapStateToProps)(AppLayout);
