import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Col, Row, Button, List } from 'antd';
import { fetchCompanyGroup, fetchLevel } from '../../actions';
import styles from './GroupSetup.module.css';

class GroupSetup extends Component {
  constructor(props) {
    super(props);
    this.renderGroupLevelCard = this.renderGroupLevelCard.bind(this);
    this.renderGroupLevelDetail = this.renderGroupLevelDetail.bind(this);
  }

  componentDidMount() {
    this.props.fetchCompanyGroup(this.props.current_user.data.company_id);
    this.props.fetchLevel(this.props.current_user.data.company_id, '1');
  }

  renderGroupLevelDetail(level) {
    const data = this.props.level[`level${level}`];

    if (data) {
      return (
        <List
          footer={
            <div className={styles.FooterContainer}>
              <p>{`${data.length} item(s)`}</p>
              <Button type='primary'>Add</Button>
            </div>
          }
          itemLayout='horizontal'
          dataSource={data}
          renderItem={item => (
            <List.Item actions={[
              <Button
                shape='circle'
                icon='question'
              />,
              <Button
                ghost
                type='danger'
                shape='circle'
                icon='delete'
              />
            ]}>
              <List.Item.Meta
                title={item.name}
                onClick={() => this.props.fetchLevel(item.id, level + 1)}
                className={styles.ListTitle}
              />
            </List.Item>
          )}
        />
      );
    }

    return null;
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
        <Card
          bordered={false}
          title={`Level ${level} - ${name}`}
          style={{ width: '20em' }}
        >
          {this.renderGroupLevelDetail(level)}
        </Card>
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

function mapStateToProps({ current_user, company_group, level }) {
  return {
    current_user,
    company_group,
    level
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchLevel })(GroupSetup);