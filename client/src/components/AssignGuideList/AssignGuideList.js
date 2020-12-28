import React from 'react';
import { Col, Row } from 'antd';
import withAdmin from '../../hocs/withAdmin';
import AssignableGuideTable from '../AssignableGuideTable';
import AssignableGuideDetailCard from '../AssignableGuideDetailCard';
import styles from './AssignGuideList.module.css';

const AssignGuideList = () => (
  <Row className={styles.Row} gutter={14}>
    <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
      <div className={styles.TableContainer}>
        <AssignableGuideTable />
      </div>
    </Col>
    <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
      <AssignableGuideDetailCard />
    </Col>
  </Row>
);

export default withAdmin(AssignGuideList);
