import React, { Component } from 'react';
import { Row, Col } from 'antd';
import JobTable from '../JobTable';
import JobDetailCard from '../JobDetailCard';
import styles from './JobList.module.css';

class JobList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.handleOnRowSelect = this.handleOnRowSelect.bind(this);
  }

  handleOnRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={18} lg={16} md={16} sm={12} xs={24}>
          <JobTable
            onRowSelect={this.handleOnRowSelect}
            selectedRow={this.state.selectedRow}
          />
        </Col>
        <Col xl={6} lg={8} md={8} sm={12} xs={24} className={styles.JobDetailCard}>
          <JobDetailCard onRowSelect={this.handleOnRowSelect} />
        </Col>
      </Row>
    );
  }
}

export default JobList;