import React from 'react';
import { Col, Row } from 'antd';
import Summary from './Summary';
import Settings from './Settings';
import Tools from './Tools';
import Warning from './Warning';

const GuideSummary = () => (
  <div>
    <Row gutter={14}>
      <Col xs={24} sm={24} md={24} lg={12} xl={12}>
        <Summary />
        <Settings />
      </Col>
      <Col xs={24} sm={24} md={24} lg={12} xl={12}>
        <Tools />
        <Warning />
      </Col>
    </Row>
  </div>
);

export default GuideSummary;