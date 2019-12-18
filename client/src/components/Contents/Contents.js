import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col, Tabs, Table } from 'antd';
import { fetchFileList, fetchFileTypeId, fetchFileData, selectModule } from '../../actions';
import FileData from '../FileData';

const { TabPane } = Tabs;

const SCENARIOS_COLUMNS = [
  {
    title: 'Title',
    dataIndex: 'scenario_name',
    key: 'title'
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description'
  },
  {
    title: 'Creator',
    dataIndex: 'creator_id',
    key: 'creator'
  },
  {
    title: 'Privacy Level',
    dataIndex: 'privacy_level',
    key: 'privacy_level'
  }
];

const RESOURCES_COLUMNS = [
  {
    title: 'Title',
    dataIndex: 'name',
    key: 'title'
  },
  {
    title: 'Type',
    dataIndex: 'type',
    key: 'type'
  },
  {
    title: 'Class',
    dataIndex: 'class',
    key: 'class'
  }
];

class Contents extends Component {
  constructor(props) {
    super(props);
    this.handleTabChange = this.handleTabChange.bind(this);
    this.renderContentsTable = this.renderContentsTable.bind(this);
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

  renderContentsTable(columns) {
    return (
      <Table
        columns={columns}
        loading={this.props.file_list.is_fetching}
        dataSource={this.props.file_list.data}
        rowKey={record => record.scenario_id || record.id}
        onRow={record => {
          return {
            onClick: () => this.props.fetchFileData(record)
          };
        }}
      />
    );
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
              {this.renderContentsTable(SCENARIOS_COLUMNS)}
            </TabPane>
            <TabPane tab='Resources' key='resources'>
              {this.renderContentsTable(RESOURCES_COLUMNS)}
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

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList, fetchFileTypeId, fetchFileData, selectModule })(Contents);