import React from 'react';
import { connect } from 'react-redux';
import { Col, Row, Result } from 'antd';
import MyJobTable from '../MyJobTable/MyJobTable';
import MyJobDetailCard from '../MyJobDetailCard/MyJobDetailCard';
import styles from './MyJobList.module.css';

const MyJobList = ({ current_user }) => {
  if (
    !current_user.data.is_system_admin &&
    !current_user.data.permissions.includes(
      '25a600b8-f2b2-450d-ab59-a3a27bf0c133'
    )
  ) {
    return (
      <Result
        status='warning'
        title='Access Denied'
        subTitle='You do not have permission to access the job list'
      />
    );
  }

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

function mapStateToProps({ current_user }) {
  return {
    current_user,
  };
}

export default connect(mapStateToProps)(MyJobList);
