import React from 'react';
import { Col, Row } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import styles from './GuideList.module.css';

const GuideList = () => (
  <Row className={styles.Row} gutter={14}>
    <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
      <div className={styles.TableContainer}>
        <GuideTable />
      </div>
    </Col>
    <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
      <GuideDetailCard />
    </Col>
  </Row>
);

export default GuideList;
