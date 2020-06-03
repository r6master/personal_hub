import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Row, Col, Tabs } from 'antd';
import ResourceTable from './ResourceTable';
import ResourceDetailCard from './ResourceDetailCard';
import AddResourceModal from '../Modals/AddResourceModal';
import { fetchResourceList, resetResourceData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import styles from './ResourceList.module.css';

const { TabPane } = Tabs;

const TABPANE = [
  { tab: 'Model', key: 'model' },
  { tab: 'Video', key: 'video' },
  { tab: 'Image', key: 'image' },
  { tab: 'PDF', key: 'pdf' },
  { tab: 'Etc', key: 'etc' },
];

class ResourceList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false
    };
    this.onTabChange = this.onTabChange.bind(this);
    this.onResourceModalOpen = this.onResourceModalOpen.bind(this);
    this.onResourceModalClose = this.onResourceModalClose.bind(this);
  }

  componentDidMount() {
    this.props.resetResourceData();
    this.props.fetchResourceList('model');
  }

  componentWillUnmount() {
    this.props.resetResourceData();
  }

  onResourceModalOpen() {
    this.setState({ visible: true });
  }

  onResourceModalClose() {
    this.setState({ visible: false });
  }

  onTabChange(type) {
    this.props.resetResourceData();
    this.props.fetchResourceList(type);
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={18} lg={16} md={16} sm={12} xs={24}>
          <Button
            className={styles.AddResourceBtn}
            icon='plus'
            onClick={this.onResourceModalOpen}
          >
            Add
          </Button>
          <Tabs
            type='card'
            animated={false}
            defaultActiveKey='model'
            onChange={this.onTabChange}
          >
            {TABPANE.map(({ tab, key }) => (
              <TabPane tab={tab} key={key}>
                <ResourceTable tab={tab} />
              </TabPane>
            ))}
          </Tabs>
        </Col>
        <Col xl={6} lg={8} md={8} sm={12} xs={24} className={styles.ResourceDetailCard}>
          <ResourceDetailCard />
        </Col>
        <AddResourceModal
          visible={this.state.visible}
          onResourceModalOpen={this.onResourceModalOpen}
          onResourceModalClose={this.onResourceModalClose}
        />
      </Row>
    );
  }
}

function mapStateToProps({ file_list }) {
  return {
    file_list
  };
}

export default checkModules(requireAuth(connect(mapStateToProps, { fetchResourceList, resetResourceData })(ResourceList)));