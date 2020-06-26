import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col } from 'antd';
import DataTable from '../DataTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, fetchGuideList, resetGuideData } from '../../actions';
import requireAuth from '../../utils/requireAuth';
import styles from './GuideList.module.css';

const columns = [
  {
    title: 'Title',
    field: 'title'
  },
  {
    title: 'Description',
    field: 'description',
    searchable: false
  },
  {
    title: 'Creator',
    field: 'first_name',
    searchable: false
  },
  {
    title: 'Type',
    field: 'type',
    searchable: false
  },
  {
    title: 'Privacy Level',
    field: 'privacy_level',
    searchable: false
  }
];

class GuideList extends Component {
  componentDidMount() {
    this.props.fetchGuideList();
  }

  componentWillUnmount() {
    this.props.resetGuideData();
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={16} lg={16} md={16} sm={12} xs={24}>
          <DataTable
            columns={columns}
            data={this.props.guides.data}
            isLoading={this.props.guides.is_fetching}
            listType='GUIDE'
            onRowClick={data => this.props.fetchGuideData(data.id)}
          />
        </Col>
        <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.GuideDetailCard}>
          <GuideDetailCard onViewClick={() => this.props.history.push(`/guide/view/${this.props.guide.data.id}`)} />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ guide, guides }) {
  return {
    guide,
    guides
  };
};

export default requireAuth(connect(mapStateToProps, { fetchGuideData, fetchGuideList, resetGuideData })(GuideList));