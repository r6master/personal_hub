import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, Row } from 'antd';
import ResourceTable from './ResourceTable';
import ResourceDetailCard from './ResourceDetailCard';
import AddResourceModal from '../Modals/AddResourceModal';
import { fetchResourceData, resetResourceData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import styles from './ResourceList.module.css';

class ResourceList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false
    };
    this.onResourceModalOpen = this.onResourceModalOpen.bind(this);
    this.onResourceModalClose = this.onResourceModalClose.bind(this);
  }

  componentWillUnmount() {
    this.props.resetResourceData();
  }

  onResourceModalOpen() {
    this.setState({ isVisible: true });
  }

  onResourceModalClose() {
    this.setState({ isVisible: false });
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
          <ResourceTable onRowClick={data => this.props.fetchResourceData(data.id)} />
        </Col>
        <Col xl={6} lg={8} md={8} sm={12} xs={24} className={styles.ResourceDetailCard}>
          <ResourceDetailCard onRowClick={(_e, data) => console.log(data)} />
        </Col>
        <AddResourceModal
          isVisible={this.state.isVisible}
          onResourceModalOpen={this.onResourceModalOpen}
          onResourceModalClose={this.onResourceModalClose}
        />
      </Row>
    );
  }
}

export default checkModules(requireAuth(connect(null, { fetchResourceData, resetResourceData })(ResourceList)));