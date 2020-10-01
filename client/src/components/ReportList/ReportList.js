import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Col, Result, Row, Tooltip } from 'antd';
import DataTable from '../DataTable';
import ReportDetailCard from '../ReportDetailCard';
import {
  fetchReportData,
  fetchReportList,
  resetReportData,
  resetReportList,
} from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import styles from './ReportList.module.css';

const columns = [
  {
    title: 'TITLE',
    field: 'title',
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      maxWidth: 200,
    },
  },
  {
    title: 'DESCRIPTION',
    field: 'description',
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      maxWidth: 200,
    },
    searchable: false,
  },
  {
    title: 'DATE',
    field: 'time_report',
    searchable: false,
    render: ({ time_report }) => {
      const { daysAgo, fullDate } = getLocalTime(time_report);
      if (daysAgo) {
        return (
          <Tooltip title={fullDate} placement='right'>
            <span>{daysAgo}</span>
          </Tooltip>
        );
      } else {
        return <span>{fullDate}</span>;
      }
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
    },
  },
  {
    title: 'REPORT BY',
    render: ({ first_name, last_name }) => (
      <Avatar className={styles.Avatar} size={24}>
        {first_name[0].toUpperCase()}
        {last_name[0].toUpperCase()}
      </Avatar>
    ),
    searchable: false,
  },
  {
    title: 'COMPLETION',
    render: ({ answered_task, total_task }) => (
      <span>
        {Math.round((parseInt(answered_task) / parseInt(total_task)) * 100)}%
      </span>
    ),
    searchable: false,
  },
];

class ReportList extends Component {
  constructor(props) {
    super(props);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleViewClick = this.handleViewClick.bind(this);
  }

  componentDidMount() {
    const { is_system_admin } = this.props.current_user.data;
    is_system_admin
      ? this.props.fetchReportList(true)
      : this.props.fetchReportList();
  }

  componentWillUnmount() {
    this.props.resetReportData();
  }

  handleRowClick({ report_id }) {
    this.props.fetchReportData(report_id);
  }

  handleViewClick() {
    this.props.history.push(`/report/view/${this.props.guide.data.id}`);
  }

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(6)
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the report list'
        />
      );
    }

    return (
      <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={16} lg={16} md={16} sm={12} xs={24}>
          <div className={styles.TableContainer}>
            <DataTable
              canDblClick
              columns={columns}
              data={this.props.reports.data}
              height='75vh'
              isLoading={this.props.reports.is_fetching}
              onComponentUnmount={this.props.resetReportList}
              onRowClick={this.handleRowClick}
            />
          </div>
        </Col>
        <Col className={styles.Col} xl={8} lg={8} md={8} sm={12} xs={24}>
          <ReportDetailCard />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ current_user, guide, reports }) {
  return {
    current_user,
    guide,
    reports,
  };
}

export default connect(mapStateToProps, {
  fetchReportData,
  fetchReportList,
  resetReportData,
  resetReportList,
})(ReportList);
