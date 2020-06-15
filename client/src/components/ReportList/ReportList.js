import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Row, Col } from 'antd';
import GuideTable from '../GuideTable';
import GuideDetailCard from '../GuideDetailCard';
import { fetchGuideData, fetchReportList, resetGuideData } from '../../actions';
import styles from './ReportList.module.css';

const columns = [
  {
    title: 'Title',
    field: 'title'
  },
  {
    title: 'Assigned From',
    field: 'first_name',
    searchable: false
  },
  {
    title: 'Time Created',
    field: 'time_start',
    searchable: false
  }
];

class ReportList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.onSelectedRowReset = this.onSelectedRowReset.bind(this);
  }

  componentDidMount() {
    this.props.fetchReportList();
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
            data={this.props.reports.data}
            isLoading={this.props.reports.is_fetching}
            onRowClick={data => {
              this.setState({ selectedRow: data.tableData.id });
              this.props.fetchGuideData(data.guide_id);
            }}
            selectedRow={this.state.selectedRow}
          />
        </Col>
        <Col xl={8} lg={8} md={8} sm={12} xs={24} className={styles.GuideDetailCard}>
          <GuideDetailCard
            onViewClick={() => this.props.history.push(`/report/view/${this.props.guide.data.id}`)}
            onSelectedRowReset={this.onSelectedRowReset}
          />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ guide, reports }) {
  return {
    guide,
    reports
  };
};

export default connect(mapStateToProps, { fetchGuideData, fetchReportList, resetGuideData })(ReportList);