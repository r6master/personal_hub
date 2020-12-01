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
    headerStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 450,
      maxWidth: 450,
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 450,
      maxWidth: 450,
    },
  },
  {
    title: 'DESCRIPTION',
    field: 'description',
    headerStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    searchable: false,
  },
  {
    title: 'DATE',
    field: 'time_report',
    searchable: false,
    render: ({ time_report }) => {
      const { fullDate } = getLocalTime(time_report);
      return <span>{fullDate}</span>;
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
    },
  },
  {
    title: 'REPORT BY',
    render: ({ first_name, last_name, profile_url }) =>
      profile_url ? (
        <Tooltip title={`${first_name} ${last_name}`} placement='right'>
          <Avatar className={styles.Avatar} src={`/${profile_url}`} size={24} />
        </Tooltip>
      ) : (
        <Tooltip title={`${first_name} ${last_name}`} placement='right'>
          <Avatar className={styles.Avatar} size={24}>
            {first_name[0].toUpperCase()}
            {last_name[0].toUpperCase()}
          </Avatar>
        </Tooltip>
      ),
    headerStyle: {
      textAlign: 'center',
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    searchable: false,
  },
  {
    title: 'COMPLETION',
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 100,
      maxWidth: 100,
    },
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

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        '25a600b8-f2b2-450d-ab59-a3a27bf0c133'
      )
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
        <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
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
        <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
          <ReportDetailCard />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ current_user, reports }) {
  return {
    current_user,
    reports,
  };
}

export default connect(mapStateToProps, {
  fetchReportData,
  fetchReportList,
  resetReportData,
  resetReportList,
})(ReportList);
