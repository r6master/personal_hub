import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col, Tabs } from 'antd';
import ContentsTable from '../ContentsTable';
import ContentDetailCard from '../ContentDetailCard';
import { fetchFileList, resetFileData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import styles from './ContentList.module.css';

const { TabPane } = Tabs;

const TABPANE = [
  { tab: 'Scenarios', key: 'scenarios', columns: 'SCENARIOS_COLUMN' },
  { tab: 'Resources', key: 'resources', columns: 'RESOURCES_COLUMN' },
];

class ContentList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.handleTabChange = this.handleTabChange.bind(this);
    this.handleOnRowSelect = this.handleOnRowSelect.bind(this);
  }

  componentDidMount() {
    this.props.resetFileData();
    this.props.fetchFileList(this.props.file_list.type_id);
  }

  componentWillUnmount() {
    this.props.resetFileData();
  }

  handleTabChange(type) {
    this.setState({ selectedRow: null });
    if (type === 'scenarios') {
      this.props.resetFileData();
      this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
    } else {
      this.props.resetFileData();
      this.props.fetchFileList('resources');
    }
  }

  handleOnRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={18} lg={16} md={16} sm={12} xs={24}>
          <Tabs
            type='card'
            animated={false}
            defaultActiveKey={this.props.file_list.type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ? 'scenarios' : 'resources'}
            onChange={this.handleTabChange}
          >
            {TABPANE.map(({ tab, key, columns }) => (
              <TabPane tab={tab} key={key}>
                <ContentsTable
                  columns={columns}
                  onRowSelect={this.handleOnRowSelect}
                  selectedRow={this.state.selectedRow}
                />
              </TabPane>
            ))}
          </Tabs>
        </Col>
        <Col xl={6} lg={8} md={8} sm={12} xs={24} className={styles.ContentDetailCard}>
          <ContentDetailCard />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ file_list }) {
  return {
    file_list
  };
}

export default checkModules(requireAuth(connect(mapStateToProps, { fetchFileList, resetFileData })(ContentList)));