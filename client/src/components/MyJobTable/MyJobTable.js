import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable from 'material-table';
import { Avatar, Empty, Tooltip } from 'antd';
import Loader from '../Loader';
import {
  fetchMyJobList,
  fetchMyJobData,
  resetMyJobData,
  resetMyJobList,
  searchMyJob,
} from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import styles from './MyJobTable.module.css';

const tableStyles = {
  table: { marginBottom: '1em', boxShadow: 'none' },
};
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
    title: 'ASSIGNED',
    field: 'time_assign',
    searchable: false,
    render: ({ first_name, last_name, time_assign, profile_url }) => {
      const { fullDate } = getLocalTime(time_assign);
      if ((first_name, last_name)) {
        if (profile_url) {
          return (
            <div className={styles.AssignedContainer}>
              <span>{fullDate}</span>
              <Tooltip title={`${first_name} ${last_name}`} placement='right'>
                <Avatar
                  className={styles.Avatar}
                  src={`/${profile_url}`}
                  size={24}
                />
              </Tooltip>
            </div>
          );
        } else {
          return (
            <div className={styles.AssignedContainer}>
              <span>{fullDate}</span>
              <Tooltip title={`${first_name} ${last_name}`} placement='right'>
                <Avatar className={styles.Avatar} size={24}>
                  {first_name[0].toUpperCase()}
                  {last_name[0].toUpperCase()}
                </Avatar>
              </Tooltip>
            </div>
          );
        }
      }
    },
    cellStyle: {
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
    },
  },
  {
    title: 'REPORTS',
    field: 'count_report',
    headerStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 50,
      maxWidth: 50,
    },
    cellStyle: {
      textAlign: 'center',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      minWidth: 50,
      maxWidth: 50,
    },
    searchable: false,
  },
];
const components = {
  OverlayLoading: props => <Loader {...props} delay={500} height='100%' />,
};

class MyJobTable extends Component {
  constructor(props) {
    super(props);
    this.state = { selectedRow: null };
    this.onRowSelect = this.onRowSelect.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.length !== this.props.length) {
      this.onRowSelect(null);
    }
  }

  componentWillUnmount() {
    this.props.resetMyJobData();
    this.props.resetMyJobList();
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  handleRowClick(_e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      // REVERT IF NECESSARY
      // e.target.ondblclick = () => {
      //   if (data.report_id) {
      //     this.props.history.push(
      //       `/report/view/id=${data.report_id}&guide_id=${data.id}`
      //     );
      //   } else {
      //     return notification.error({
      //       message: 'There are no reports for this job',
      //     });
      //   }
      // };
      this.onRowSelect(data.tableData.id);
      this.props.fetchMyJobData(data.id);
    }
  }

  handleRowStyle(rowData) {
    return {
      backgroundColor:
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '#e6f7ff'
          : '#ffffff',
      borderLeft:
        rowData && rowData.tableData.id === this.state.selectedRow
          ? '0.3em solid #1890ff'
          : 'none',
    };
  }

  async handleTableDataFetch(query) {
    let request;
    if (query.search) {
      request = await this.props.searchMyJob(query.search);
    } else {
      request = await this.props.fetchMyJobList({
        page: query.page,
        limit: query.pageSize,
      });
    }
    this.props.resetMyJobData();
    this.setState({ selectedRow: null });
    return {
      data: request.payload.results,
      page: parseInt(request.payload.page),
      limit: parseInt(request.payload.limit),
      totalCount: parseInt(request.payload.total_count),
    };
  }

  getTableOptions() {
    return {
      debounceInterval: 500,
      draggable: false,
      headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
      maxBodyHeight: '70vh',
      minBodyHeight: '70vh',
      pageSize: 10,
      pageSizeOptions: [5, 10, 25],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  render() {
    return (
      <MaterialTable
        columns={columns}
        components={components}
        data={this.handleTableDataFetch}
        isLoading={this.props.is_fetching}
        localization={{
          body: {
            emptyDataSourceMessage: !this.props.is_fetching &&
              this.props.length === 0 && (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ),
          },
        }}
        options={this.getTableOptions()}
        onRowClick={this.handleRowClick}
        style={tableStyles.table}
      />
    );
  }
}

function mapStateToProps({ my_jobs }) {
  return {
    is_fetching: my_jobs.is_fetching,
    length: my_jobs.data.length,
  };
}

export default withRouter(
  connect(mapStateToProps, {
    fetchMyJobList,
    fetchMyJobData,
    resetMyJobData,
    resetMyJobList,
    searchMyJob,
  })(MyJobTable)
);
