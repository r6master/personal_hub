import React from 'react';
import { Col, Row } from 'antd';
import MyJobTable from '../MyJobTable/MyJobTable';
import MyJobDetailCard from '../MyJobDetailCard/MyJobDetailCard';
import styles from './MyJobList.module.css';

const MyJobList = () => {
  return (
    <Row className={styles.Row} gutter={14}>
      <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
        <div className={styles.TableContainer}>
          <MyJobTable />
        </div>
      </Col>
      <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
        <MyJobDetailCard />
      </Col>
    </Row>
  );
};

export default MyJobList;
