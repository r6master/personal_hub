import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable from 'material-table';
import { Tooltip } from '@material-ui/core';
import { Avatar, Empty } from 'antd';
import CompanyFilterDropdown from '../../CompanyFilterDropdown';
import Loader from '../../Loader';
import styles from '../Style/Assign.module.css';
import {
  fetchAssignableGuideList,
  fetchAssignableGuideData,
  fetchAssignedGuideUsers,
  fetchCompanyList,
  resetAssignableGuideData,
  resetAssignableGuideList,
  resetAssignedGuideUsersData,
} from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';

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
      if (last_assign) {
        const { fullDate } = getLocalTime(last_assign);
        if (profile_url) {
          return (
            <div className={styles.LastAssignedContainer}>
              <span>{fullDate}</span>
              <Tooltip title={`${first_name} ${last_name}`}>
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
              <Tooltip title={`${first_name} ${last_name}`}>
                <Avatar className={styles.Avatar} size={24}>
                  {first_name[0].toUpperCase()}
                  {last_name[0].toUpperCase()}
                </Avatar>
              </Tooltip>
            </div>
          );
        }
      } else {
        return <span>Checklist not yet assigned</span>;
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
    this.handleCompanySelect = this.handleCompanySelect.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchAssignableGuideList(request[0].id);
      }
    } else {
      this.props.fetchAssignableGuideList(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetAssignableGuideList();
    this.props.resetAssignableGuideData();
    this.props.resetAssignedGuideUsersData();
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

  handleCompanySelect(id) {
    this.props.fetchAssignableGuideList(id);
    this.props.resetAssignableGuideData();
    this.setState({ selectedRow: null });
  }

  getTableOptions() {
    return {
      debounceInterval: 500,
      draggable: false,
      emptyRowsWhenPaging: false,
      headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
      maxBodyHeight: '67vh',
      minBodyHeight: '67vh',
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
    return this.props.current_user.data.is_system_admin &&
      !this.props.companies.data.length ? (
      <Loader delay={1000} height='100%' tip='' />
    ) : (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          onSelect={this.handleCompanySelect}
        />
        <MaterialTable
          columns={columns}
          components={components}
          data={this.props.assignable_guides.data}
          isLoading={this.props.assignable_guides.is_fetching}
          localization={{
            body: {
              emptyDataSourceMessage: !this.props.assignable_guides
                .is_fetching &&
                this.props.assignable_guides.data?.length === 0 && (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
            },
          }}
          options={this.getTableOptions()}
          onRowClick={this.handleRowClick}
          style={tableStyles.table}
        />
      </React.Fragment>
    );
  }
}

function mapStateToProps({
  assignable_guides,
  assigned_guide_users,
  companies,
  current_user,
}) {
  return {
    assignable_guides,
    companies,
    current_user,
    is_guide_assigned: assigned_guide_users.is_guide_assigned,
    is_guide_removed: assigned_guide_users.is_guide_removed,
  };
}

export default withRouter(
  connect(mapStateToProps, {
    fetchAssignableGuideList,
    fetchAssignableGuideData,
    fetchAssignedGuideUsers,
    fetchCompanyList,
    resetAssignableGuideData,
    resetAssignableGuideList,
    resetAssignedGuideUsersData,
  })(AssignableGuideTable)
);
