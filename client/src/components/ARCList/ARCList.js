import React from 'react';
import { Col, Row } from 'antd';
import ARCTable from './ARCTable';
import ARCDetailCard from './ARCDetailCard';
import styles from './ARCList.module.css';

const ARCList = () => (
  <Row className={styles.Row} gutter={14}>
    <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
      <div className={styles.TableContainer}>
        <ARCTable />
      </div>
    </Col>
    <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
      <ARCDetailCard />
    </Col>
  </Row>
);

export default ARCList;
