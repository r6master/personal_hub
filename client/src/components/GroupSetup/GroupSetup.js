import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Typography, Col, Row } from 'antd';
import { fetchCompanyGroup } from '../../actions';

const { Title } = Typography;

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.renderGroupLevelCard = this.renderGroupLevelCard.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
  }

  renderGroupLevelCard() {
    const sortByLevel = this.props.company_group.data.sort((a, b) => a.level - b.level);
    return sortByLevel.map(({ id, name, level }) => (
      <Col
        key={id}
        xs={24}
        sm={24}
        md={12}
        lg={6}
        xl={6}
      >
        <Title level={4}>
          Level {level}
        </Title>
        <Card
          hoverable
          title={name}
          bordered={false}
          style={{ width: '20em' }}
        />
      </Col>
    ));
  }

  render() {
    return (
      <Row gutter={16}>
        {this.renderGroupLevelCard()}
      </Row>
    );
  }
}

function mapStateToProps({ current_user, company_group }) {
  return {
    current_user,
    company_group
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup })(GroupSetup);