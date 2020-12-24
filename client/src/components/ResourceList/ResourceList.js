import React, { Component } from 'react';
import { Col, Row } from 'antd';
import ResourceTable from '../ResourceTable';
import ResourceDetailCard from '../ResourceDetailCard';
import styles from './ResourceList.module.css';

class ResourceList extends Component {
  render() {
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

export default ResourceList;
