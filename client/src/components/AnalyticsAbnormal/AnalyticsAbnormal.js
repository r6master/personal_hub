import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Col, Result, Row } from 'antd';
import {
  fetchAbnormalReport,
  fetchAbnormalReports,
  resetAbnormalReport,
  resetAbnormalReports,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import DataTable from '../DataTable';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import DetailCard from './DetailCard';
import styles from './AnalyticsAbnormal.module.css';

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
    field: 'time_finish',
    searchable: false,
    render: ({ time_finish }) => <span>{time_finish}</span>,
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
    searchable: false,
  },
  {
    title: 'CRITERION',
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
    searchable: false,
    render: ({ prediction }) => <span>{prediction * 100}%</span>,
  },
];

class AnalyticsAbnormal extends Component {
  constructor(props) {
    super(props);
    this.onRowClick = this.onRowClick.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id) {
      this.props.fetchAbnormalReports(this.props.filtered_company_id);
    } else {
      this.props.fetchAbnormalReports(company_id);
    }
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.filtered_company_id &&
      prevProps.filtered_company_id !== this.props.filtered_company_id
    ) {
      this.props.resetAbnormalReport();
      this.props.fetchAbnormalReports(this.props.filtered_company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetAbnormalReport();
    this.props.resetAbnormalReports();
  }

  onRowClick(data) {
    this.props.fetchAbnormalReport(data);
  }

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        'c7760268-3396-48d4-8229-f876e3b46da0'
      )
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the abnormal analytics'
        />
      );
    }

    return (
      <React.Fragment>
        <CompanyFilterDropdown />
        <Row className={styles.Row} gutter={14}>
          <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
            <div className={styles.TableContainer}>
              <DataTable
                canDblClick
                columns={columns}
                data={this.props.abnormal_reports.data}
                isLoading={this.props.abnormal_reports.is_fetching}
                onComponentUnmount={this.props.resetAbnormalReports}
                onRowClick={this.onRowClick}
              />
            </div>
          </Col>
          <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
            <DetailCard />
          </Col>
        </Row>
      </React.Fragment>
    );
  }
}

function mapStateToProps({
  abnormal_reports,
  current_user,
  filtered_company_id,
}) {
  return {
    abnormal_reports,
    current_user,
    filtered_company_id,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    fetchAbnormalReport,
    fetchAbnormalReports,
    resetAbnormalReport,
    resetAbnormalReports,
  })(AnalyticsAbnormal)
);
