import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Result, Row } from 'antd';
import ResourceTable from '../ResourceTable';
import ResourceDetailCard from '../ResourceDetailCard';
import styles from './ResourceList.module.css';

class ResourceList extends Component {
  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        'd30370b5-29c0-4fdb-871a-8e26dd66d5cb'
      )
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to access the resources'
        />
      );
    }

    return (
      <React.Fragment>
        <Row className={styles.Row} gutter={14}>
          <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
            <ResourceTable height='65vh' />
          </Col>
          <Col
            className={`${styles.Col} ${styles.ResourceDetailCard}`}
            xl={6}
            lg={6}
            md={6}
            sm={12}
            xs={24}
          >
            <ResourceDetailCard />
          </Col>
        </Row>
      </React.Fragment>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user,
  };
}

export default connect(mapStateToProps)(ResourceList);
