import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, fetchGuideList, resetGuideData } from '../../actions';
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
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.onSelectedRowReset = this.onSelectedRowReset.bind(this);
  }

  componentDidMount() {
    this.props.fetchGuideList();
  }

  componentWillUnmount() {
    this.props.resetGuideData();
  }

  onSelectedRowReset() {
    this.setState({ selectedRow: null });
  }

  render() {
    return (
      <Row gutter={24}>
        <Col xl={16} lg={16} md={16} sm={12} xs={24}>
          <GuideTable
            columns={columns}
            data={this.props.guides.data}
            isLoading={this.props.guides.is_fetching}
            onRowClick={data => {
              this.setState({ selectedRow: data.tableData.id });
              this.props.fetchGuideData(data.id);
            }}
            selectedRow={this.state.selectedRow}
          />
        </Col>
        <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.GuideDetailCard}>
          <GuideDetailCard
            onViewClick={() => this.props.history.push(`/guide/view/${this.props.guide.data.id}`)}
            onSelectedRowReset={this.onSelectedRowReset}
          />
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

export default connect(mapStateToProps, { fetchGuideData, fetchGuideList, resetGuideData })(GuideList);