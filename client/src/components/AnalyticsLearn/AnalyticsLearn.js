import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Result, Row, Empty } from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem } from '@material-ui/core';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import withAdmin from '../../hocs/withAdmin';
import { fetchAiLearnReports, resetAiLearnReports } from '../../actions';
import styles from './AnalyticsLearn.module.css';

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
    title: 'LEARN COUNT',
    field: 'count',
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
];

class AnalyticsLearn extends Component {
  constructor(props) {
    super(props);
    this.state = { anchorEl: null, selectedRow: null };
    this.onMenuOpen = this.onMenuOpen.bind(this);
    this.onMenuClose = this.onMenuClose.bind(this);
    this.onRowClick = this.onRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
  }
  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id) {
      this.props.fetchAiLearnReports(this.props.filtered_company_id);
    } else {
      this.props.fetchAiLearnReports(company_id);
    }
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.filtered_company_id &&
      prevProps.filtered_company_id !== this.props.filtered_company_id
    ) {
      this.props.fetchAiLearnReports(this.props.filtered_company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetAiLearnReports();
  }

  onMenuOpen(e, data) {
    this.setState({ anchorEl: e.currentTarget, selectedUserData: data });
  }

  onMenuClose() {
    this.setState({ anchorEl: null });
  }

  onRowClick(_e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      this.setState({ selectedRow: data.tableData.id });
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

  renderActions() {
    return [
      rowData => {
        if (rowData.tableData.id === this.state.selectedRow) {
          return {
            icon: 'more_vert',
            iconProps: { color: 'action' },
            tooltip: 'More',
            onClick: (e, data) => this.onMenuOpen(e, data),
          };
        }
      },
    ];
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

  getTableLocalization() {
    return {
      body: {
        emptyDataSourceMessage: !this.props.ai_learn_reports.is_fetching &&
          this.props.ai_learn_reports.data.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ),
      },
      header: { actions: '' },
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
          subTitle='You do not have permission to view the analytics summary'
        />
      );
    }

    return (
      <React.Fragment>
        <CompanyFilterDropdown />
        <Row className={styles.Row}>
          <Col className={styles.Col} xl={24} lg={24} md={24} sm={24} xs={24}>
            <div className={styles.TableContainer}>
              <MaterialTable
                actions={this.renderActions()}
                columns={columns}
                data={this.props.ai_learn_reports.data}
                isLoading={this.props.ai_learn_reports.is_fetching}
                localization={this.getTableLocalization()}
                options={this.getTableOptions()}
                style={tableStyle}
                onRowClick={this.onRowClick}
              />
            </div>
          </Col>
        </Row>
        <Menu
          keepMounted
          anchorEl={this.state.anchorEl}
          open={Boolean(this.state.anchorEl)}
          onClose={this.onMenuClose}
        >
          <MenuItem
            onClick={() => {
              this.onMenuClose();
            }}
          >
            Learn data
          </MenuItem>
          <MenuItem
            onClick={() => {
              this.onMenuClose();
            }}
          >
            Download template
          </MenuItem>
          <MenuItem
            className={styles.WarningText}
            onClick={() => {
              this.onMenuClose();
            }}
          >
            Init learn data
          </MenuItem>
        </Menu>
      </React.Fragment>
    );
  }
}

function mapStateToProps({
  ai_learn_reports,
  current_user,
  filtered_company_id,
}) {
  return {
    ai_learn_reports,
    current_user,
    filtered_company_id,
  };
}

export default withAdmin(
  connect(mapStateToProps, { fetchAiLearnReports, resetAiLearnReports })(
    AnalyticsLearn
  )
);
