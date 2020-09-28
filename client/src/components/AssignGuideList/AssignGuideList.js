import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Row } from 'antd';
import withAdmin from '../../hocs/withAdmin';
import withAuth from '../../hocs/withAuth';
import {
  resetAssignableGuideList,
  resetAssignedGuideUsersData,
} from '../../actions';
import AssignableGuideTable from '../AssignableGuideTable';
import AssignableGuideDetailCard from '../AssignableGuideDetailCard';
import styles from './AssignGuideList.module.css';

class AssignGuideList extends Component {
  componentWillUnmount() {
    this.props.resetAssignableGuideList();
    this.props.resetAssignedGuideUsersData();
  }

  render() {
    return (
      <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={16} lg={16} md={16} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <AssignableGuideTable />
          </div>
        </Col>
        <Col className={styles.Col} xl={8} lg={8} md={8} sm={12} xs={24}>
          <AssignableGuideDetailCard />
        </Col>
      </Row>
    );
  }
}

const mapStateToProps = ({ assignable_guides }) => {
  return { assignable_guides };
};

export default withAuth(
  withAdmin(
    connect(mapStateToProps, {
      resetAssignableGuideList,
      resetAssignedGuideUsersData,
    })(AssignGuideList)
  )
);
