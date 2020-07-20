import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Result, Row } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, resetGuideData } from '../../actions';
import styles from './GuideList.module.css';

class GuideList extends Component {
  componentWillUnmount() {
    this.props.resetGuideData();
  }

  render() {
    if (!this.props.current_user.data.is_system_admin && !this.props.current_user.data.permissions.includes(3)) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the guide list'
        />
      );
    }

    return (
      <Row className={styles.Row} gutter={24}>
        <Col className={styles.Col} xl={16} lg={16} md={16} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <GuideTable
              canDblClick
              onRowClick={data => this.props.fetchGuideData(data.id)}
            />
          </div>
        </Col>
        <Col className={styles.Col} xl={8} lg={8} md={8} sm={12} xs={24}>
          <GuideDetailCard onViewClick={() => this.props.history.push(`/guide/view/${this.props.guide.data.id}`)} />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ current_user, guide }) {
  return {
    current_user,
    guide
  };
};

export default connect(mapStateToProps, { fetchGuideData, resetGuideData })(GuideList);