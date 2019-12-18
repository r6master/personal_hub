import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col, Tabs } from 'antd';
import ContentsTable from '../ContentsTable';
import { fetchFileList, fetchFileTypeId, selectModule } from '../../actions';
import FileData from '../FileData';

const { TabPane } = Tabs;

class Contents extends Component {
  constructor(props) {
    super(props);
    this.handleTabChange = this.handleTabChange.bind(this);
  }

  componentDidMount() {
    this.props.selectModule('Contents Manager');
    this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
    this.props.fetchFileTypeId('651dfce3-7412-4982-b4de-0fcf27036609');
  }

  handleTabChange(type) {
    if (type === 'scenarios') {
      this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
      this.props.fetchFileTypeId('651dfce3-7412-4982-b4de-0fcf27036609');
    } else {
      this.props.fetchFileList('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
      this.props.fetchFileTypeId('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
    }
  }

  render() {
    return (
      <Row gutter={16}>
        <Col xl={18} lg={18} md={16} sm={12} xs={24}>
          <Tabs
            type='card'
            animated={false}
            defaultActiveKey='scenarios'
            onChange={this.handleTabChange}
          >
            <TabPane tab='Scenarios' key='scenarios'>
              <ContentsTable columns='SCENARIOS_COLUMNS' />
            </TabPane>
            <TabPane tab='Resources' key='resources'>
              <ContentsTable columns='RESOURCES_COLUMNS' />
            </TabPane>
          </Tabs>
        </Col>
        <Col xl={6} lg={6} md={8} sm={12} xs={24}>
          <FileData />
        </Col>
      </Row>
    );
  }
}

export default connect(null, { fetchFileList, fetchFileTypeId, selectModule })(Contents);