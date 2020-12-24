import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Row } from 'antd';
import ARCTable from './ARCTable';
import ARCDetailCard from './ARCDetailCard';
import { fetchGuideData, resetGuideData } from '../../actions';
import styles from './ARCList.module.css';

class ARCList extends Component {
  constructor(props) {
    super(props);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleViewClick = this.handleViewClick.bind(this);
  }

  componentWillUnmount() {
    this.props.resetGuideData();
  }

  handleRowClick({ id }) {
    this.props.fetchGuideData(id);
  }

  handleViewClick() {
    this.props.history.push(`/guide/view/${this.props.guide.data.id}`);
  }

  render() {
    return (
      <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <ARCTable onRowClick={this.handleRowClick} />
          </div>
        </Col>
        <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
          <ARCDetailCard onViewClick={this.handleViewClick} />
        </Col>
      </Row>
    );
  }
}

export default connect(null, {
  fetchGuideData,
  resetGuideData,
})(ARCList);
