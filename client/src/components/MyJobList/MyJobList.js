import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Row } from 'antd';
import { resetMyJobList } from '../../actions';
import MyJobTable from '../MyJobTable/MyJobTable';
import MyJobDetailCard from '../MyJobDetailCard/MyJobDetailCard';
import styles from './MyJobList.module.css';

class MyJobList extends Component {
  componentWillUnmount() {
    this.props.resetMyJobList();
  }

  render() {
    return (
      <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={16} lg={16} md={16} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <MyJobTable />
          </div>
        </Col>
        <Col className={styles.Col} xl={8} lg={8} md={8} sm={12} xs={24}>
          <MyJobDetailCard />
        </Col>
      </Row>
    );
  }
}

export default connect(null, { resetMyJobList })(MyJobList);
