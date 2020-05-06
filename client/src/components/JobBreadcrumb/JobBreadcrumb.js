import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Breadcrumb, Divider, Icon } from 'antd';
import styles from './JobBreadcrumb.module.css'

class JobBreadcrumb extends Component {
  render() {
    return (
      <Breadcrumb className={styles.Breadcrumb}>
        <Breadcrumb.Item>
          <Link to='/job/list'><Icon type='arrow-left' /> List</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Icon type='file' /> {this.props.jobId}
          <Divider type='vertical' />
          <Icon type='clock-circle' /> {this.props.steps.data.reduce((acc, curr) => typeof curr.expected_time === 'number' ? acc + curr.expected_time : null, 0)} min
          <Divider type='vertical' />
          <Icon type='unordered-list' /> Steps: {this.props.steps.data.length}
        </Breadcrumb.Item>
      </Breadcrumb>
    );
  }
}

function mapStateToProps({ steps }) {
  return {
    steps
  };
};

export default connect(mapStateToProps)(JobBreadcrumb);