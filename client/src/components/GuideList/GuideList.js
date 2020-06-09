import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, resetGuideData } from '../../actions';
import styles from './GuideList.module.css';

class GuideList extends Component {
  componentDidMount() {
    this.props.resetGuideData();
  }

  componentWillUnmount() {
    this.props.resetGuideData();
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={16} lg={16} md={16} sm={12} xs={24}>
          <GuideTable onRowClick={data => this.props.fetchGuideData(data.id)} />
        </Col>
        <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.GuideDetailCard}>
          <GuideDetailCard />
        </Col>
      </Row>
    );
  }
}

export default connect(null, { fetchGuideData, resetGuideData })(GuideList);