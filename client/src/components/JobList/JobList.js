import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col } from 'antd';
import JobTable from '../JobTable';
import JobDetailCard from '../JobDetailCard';
import { fetchJobData, resetJobData } from '../../actions';
import styles from './JobList.module.css';

class JobList extends Component {
  componentDidMount() {
    this.props.resetJobData();
  }

  componentWillUnmount() {
    this.props.resetJobData();
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={16} lg={16} md={16} sm={12} xs={24}>
          <JobTable onRowClick={data => this.props.fetchJobData(data.id)} />
        </Col>
        <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.JobDetailCard}>
          <JobDetailCard />
        </Col>
      </Row>
    );
  }
}

export default connect(null, { fetchJobData, resetJobData })(JobList);