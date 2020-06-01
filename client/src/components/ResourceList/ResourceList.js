import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col } from 'antd';
import ResourceTable from './ResourceTable';
import ResourceDetailCard from './ResourceDetailCard';
import { fetchResourceList, resetResourceData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import styles from './ResourceList.module.css';

class ResourceList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.handleOnRowSelect = this.handleOnRowSelect.bind(this);
  }

  componentDidMount() {
    this.props.resetResourceData();
    this.props.fetchResourceList();
  }

  componentWillUnmount() {
    this.props.resetResourceData();
  }

  handleOnRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={18} lg={16} md={16} sm={12} xs={24}>
          <ResourceTable
            onRowSelect={this.handleOnRowSelect}
            selectedRow={this.state.selectedRow}
          />
        </Col>
        <Col xl={6} lg={8} md={8} sm={12} xs={24} className={styles.ResourceDetailCard}>
          <ResourceDetailCard />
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

export default checkModules(requireAuth(connect(mapStateToProps, { fetchResourceList, resetResourceData })(ResourceList)));