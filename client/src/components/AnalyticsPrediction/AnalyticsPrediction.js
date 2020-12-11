import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import { Avatar, Col, Result, Row } from 'antd';
import {
  fetchAbnormalReport,
  fetchAbnormalReports,
  fetchCompanyList,
  resetAbnormalReport,
  resetAbnormalReports,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import DataTable from '../DataTable';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import DetailCard from './DetailCard';
import styles from './AnalyticsPrediction.module.css';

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
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
  },
  {
    title: 'REPORT BY',
    render: ({ first_name, last_name, profile_url }) =>
      profile_url ? (
        <Tooltip title={`${first_name} ${last_name}`}>
          <Avatar className={styles.Avatar} src={`/${profile_url}`} size={24} />
        </Tooltip>
      ) : (
        <Tooltip title={`${first_name} ${last_name}`}>
          <Avatar className={styles.Avatar} size={24}>
            {first_name[0].toUpperCase()}
            {last_name[0].toUpperCase()}
          </Avatar>
        </Tooltip>
      ),
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
    searchable: false,
  },
  {
    title: 'NORMAL',
    render: ({ prediction }) => <span>{prediction * 100}%</span>,
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
    searchable: false,
  },
  {
    title: 'ABNORMAL',
    render: ({ prediction }) => <span>{prediction * 100}%</span>,
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 80,
      maxWidth: 80,
    },
    searchable: false,
  },
];

class AnalyticsPrediction extends Component {
  constructor(props) {
    super(props);
    this.handleSelect = this.handleSelect.bind(this);
    this.onRowClick = this.onRowClick.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        await this.props.fetchAbnormalReports(request[0].id);
      }
    } else {
      this.props.fetchAbnormalReports(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetAbnormalReport();
    this.props.resetAbnormalReports();
  }

  handleSelect(id) {
    this.props.fetchAbnormalReports(id);
  }

  onRowClick(data) {
    this.props.fetchAbnormalReport(data);
  }

  renderResult() {
    return (
      <Result
        status='warning'
        title='Access Denied'
        subTitle='You do not have permission to view the abnormal analytics'
      />
    );
  }

  renderLoader() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderContent() {
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          onSelect={this.handleSelect}
        />
        <Row gutter={14}>
          <Col xl={18} lg={18} md={18} sm={12} xs={24}>
            <DataTable
              canDblClick
              columns={columns}
              data={this.props.abnormal_reports.data}
              height='62vh'
              isLoading={this.props.abnormal_reports.is_fetching}
              onComponentUnmount={this.props.resetAbnormalReports}
              onRowClick={this.onRowClick}
            />
          </Col>
          <Col xl={6} lg={6} md={6} sm={12} xs={24}>
            <DetailCard />
          </Col>
        </Row>
      </React.Fragment>
    );
  }

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        'c7760268-3396-48d4-8229-f876e3b46da0'
      )
    ) {
      return this.renderResult();
    }

    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length
          ? this.renderLoader()
          : this.renderContent()}
      </div>
    );
  }
}

function mapStateToProps({ abnormal_reports, companies, current_user }) {
  return {
    abnormal_reports,
    companies,
    current_user,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    fetchAbnormalReport,
    fetchAbnormalReports,
    resetAbnormalReport,
    fetchCompanyList,
    resetAbnormalReports,
  })(AnalyticsPrediction)
);
