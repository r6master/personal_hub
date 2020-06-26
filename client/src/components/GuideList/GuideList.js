import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, resetGuideData } from '../../actions';
import requireAuth from '../../utils/requireAuth';
import styles from './GuideList.module.css';

class GuideList extends Component {
  componentWillUnmount() {
    this.props.resetGuideData();
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={16} lg={16} md={16} sm={12} xs={24}>
          <GuideTable
            canDblClick
            onRowClick={data => this.props.fetchGuideData(data.id)}
          />
        </Col>
        <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.GuideDetailCard}>
          <GuideDetailCard onViewClick={() => this.props.history.push(`/guide/view/${this.props.guide.data.id}`)} />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ guide }) {
  return {
    guide
  };
};

export default requireAuth(connect(mapStateToProps, { fetchGuideData, resetGuideData })(GuideList));