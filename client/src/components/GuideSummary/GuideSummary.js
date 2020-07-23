import React from 'react';
import { Col, Row } from 'antd';
import Summary from './Summary';
import Settings from './Settings';
import Tools from './Tools';
import Warning from './Warning';

const GuideSummary = ({ isModifying, mode }) => (
  <div>
    <Row gutter={24}>
      <Col xs={24} sm={24} md={24} lg={12} xl={12}>
        <Summary isModifying={isModifying} mode={mode} />
        <Settings isModifying={isModifying} mode={mode} />
      </Col>
      <Col xs={24} sm={24} md={24} lg={12} xl={12}>
        <Tools isModifying={isModifying} mode={mode} />
        <Warning isModifying={isModifying} mode={mode} />
      </Col>
    </Row>
  </div>
);

export default GuideSummary;