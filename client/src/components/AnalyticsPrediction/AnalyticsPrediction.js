import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import MaterialTable, { MTableBodyRow, MTableToolbar } from 'material-table';
import { Avatar, Empty, Result, Select } from 'antd';
import {
  fetchAbnormalReport,
  fetchAbnormalReports,
  fetchCompanyList,
  resetAbnormalReport,
  resetAbnormalReports,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import styles from './AnalyticsPrediction.module.css';

const { Option } = Select;

const tableStyle = { marginBottom: '1em', boxShadow: 'none' };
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
      minWidth: 60,
      maxWidth: 60,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 60,
      maxWidth: 60,
    },
    searchable: false,
  },
  {
    title: 'NORMAL',
    render: ({ prediction_true }) => (
      <span>{(prediction_true * 100).toFixed(0)}%</span>
    ),
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 60,
      maxWidth: 60,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 60,
      maxWidth: 60,
    },
    searchable: false,
  },
  {
    title: 'ABNORMAL',
    render: ({ prediction_false }) => (
      <span>{(prediction_false * 100).toFixed(0)}%</span>
    ),
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 60,
      maxWidth: 60,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 60,
      maxWidth: 60,
    },
    searchable: false,
  },
];

class AnalyticsPrediction extends Component {
  constructor(props) {
    super(props);
    this.handleCompanySelect = this.handleCompanySelect.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleDoubleClick = this.handleDoubleClick.bind(this);
    this.handleFilterSelect = this.handleFilterSelect.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request?.length > 0) {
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

  handleCompanySelect(id) {
    this.props.fetchAbnormalReports(id);
  }

  handleDoubleClick({ id, report_id }) {
    return window.open(`/report/view/id=${report_id}&guide_id=${id}`);
  }

  handleRowClick(data) {
    this.props.fetchAbnormalReport(data);
  }

  handleFilterSelect(value) {
    console.log(value);
  }

  getTableLocalization() {
    return {
      body: {
        emptyDataSourceMessage: !this.props.abnormal_reports.is_fetching &&
          this.props.abnormal_reports.data.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ),
      },
      header: { actions: '' },
    };
  }

  getTableOptions() {
    return {
      actionsColumnIndex: -1,
      draggable: false,
      debounceInterval: 500,
      headerStyle: {
        backgroundColor: '#1890ff',
        color: '#ffffff',
        maxWidth: 120,
        minWidth: 120,
      },
      pageSize: 10,
      pageSizeOptions: [],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  getTableComponents() {
    return {
      Row: props => (
        <MTableBodyRow
          {...props}
          onDoubleClick={() => this.handleDoubleClick(props.data)}
        />
      ),
      Toolbar: props => (
        <div className={styles.Toolbar}>
          <MTableToolbar {...props} />
          <div>
            <Select
              showArrow
              className={styles.SelectInput}
              defaultValue='ALL'
              onSelect={this.handleFilterSelect}
            >
              <Option value='ALL'>ALL</Option>
              <Option value='NORMAL'>NORMAL</Option>
              <Option value='ABNORMAL'>ABNORMAL</Option>
            </Select>
          </div>
        </div>
      ),
    };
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
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length ? (
          <Loader delay={1000} height='100%' tip='' />
        ) : (
          <React.Fragment>
            <CompanyFilterDropdown
              companyList={this.props.companies.data}
              onSelect={this.handleCompanySelect}
            />
            <MaterialTable
              components={this.getTableComponents()}
              columns={columns}
              data={this.props.abnormal_reports.data}
              isLoading={this.props.abnormal_reports.is_fetching}
              localization={this.getTableLocalization()}
              options={this.getTableOptions()}
              style={tableStyle}
              onRowClick={this.handleRowClick}
            />
          </React.Fragment>
        )}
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
