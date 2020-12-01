import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable from 'material-table';
import { Avatar, Empty, Tooltip } from 'antd';
import Loader from '../Loader';
import styles from './AssignableGuideTable.module.css';
import {
  fetchAssignableGuideList,
  fetchAssignableGuideData,
  fetchAssignedGuideUsers,
  resetAssignableGuideData,
  searchAssignableGuide,
} from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';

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
    title: 'LAST ASSIGNED',
    field: 'last_assign',
    render: ({ first_name, last_name, last_assign, profile_url }) => {
      const { fullDate } = getLocalTime(last_assign);
      if ((first_name, last_name)) {
        if (profile_url) {
          return (
            <div className={styles.LastAssignedContainer}>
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
            <div className={styles.LastAssignedContainer}>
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
    searchable: false,
  },
  {
    title: 'REPORTS',
  },
];
const components = {
  OverlayLoading: props => <Loader {...props} delay={500} height='100%' />,
};

class AssignableGuideTable extends Component {
  constructor(props) {
    super(props);
    this.state = { selectedRow: null };
    this.onRowSelect = this.onRowSelect.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
    this.tableRef = React.createRef();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.length !== this.props.length) {
      this.onRowSelect(null);
    }
    if (!prevProps.is_guide_assigned && this.props.is_guide_assigned) {
      this.tableRef.current.onQueryChange();
    }
    if (!prevProps.is_guide_removed && this.props.is_guide_removed) {
      this.tableRef.current.onQueryChange();
    }
  }

  componentWillUnmount() {
    this.props.resetAssignableGuideData();
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  handleRowClick(e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      e.target.ondblclick = () => {
        this.props.history.push(`/guide/view/${data.id}`);
      };
      this.onRowSelect(data.tableData.id);
      this.props.fetchAssignableGuideData(data.id);
      this.props.fetchAssignedGuideUsers(data.id);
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
      request = await this.props.searchAssignableGuide(query.search);
    } else {
      request = await this.props.fetchAssignableGuideList({
        page: query.page,
        limit: query.pageSize,
      });
    }
    // this.props.resetAssignableGuideData(); <-- revert back if needed later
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
        tableRef={this.tableRef}
      />
    );
  }
}

function mapStateToProps({ assignable_guides, assigned_guide_users }) {
  return {
    is_guide_assigned: assigned_guide_users.is_guide_assigned,
    is_guide_removed: assigned_guide_users.is_guide_removed,
    is_fetching: assignable_guides.is_fetching,
    length: assignable_guides.data.length,
  };
}

export default withRouter(
  connect(mapStateToProps, {
    fetchAssignableGuideList,
    fetchAssignableGuideData,
    fetchAssignedGuideUsers,
    resetAssignableGuideData,
    searchAssignableGuide,
  })(AssignableGuideTable)
);
