import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { authorizeRequest } from '../../utils/token';
import { Col, Result, Row, Empty, notification } from 'antd';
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
    this.state = {
      anchorEl: null,
      selectedGuideData: null,
      selectedRow: null,
    };
    this.onMenuOpen = this.onMenuOpen.bind(this);
    this.onMenuClose = this.onMenuClose.bind(this);
    this.onRowClick = this.onRowClick.bind(this);
    this.onLearnData = this.onLearnData.bind(this);
    this.onTemplateDownload = this.onTemplateDownload.bind(this);
    this.onInitLearnData = this.onInitLearnData.bind(this);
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
    this.setState({ anchorEl: e.currentTarget, selectedGuideData: data });
  }

  onMenuClose() {
    this.setState({ anchorEl: null });
  }

  onRowClick(_e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      this.setState({ selectedRow: data.tableData.id });
    }
  }

  onLearnData() {
    this.onMenuClose();
  }

  async onTemplateDownload() {
    const request = await axios.get(
      `/api/download_ai_template?guide_id=${this.state.selectedGuideData.id}`,
      authorizeRequest()
    );

    if (request.data.message) {
      return notification.error({
        message: 'Cannot download template',
        description: 'This AI template is empty and cannot be downloaded',
      });
    } else {
      const exportedFilenmae = `${this.state.selectedGuideData.id}.csv`;
      const blob = new Blob([request.data], {
        type: 'text/csv;charset=utf-8;',
      });
      if (navigator.msSaveBlob) {
        navigator.msSaveBlob(blob, exportedFilenmae);
      } else {
        const link = document.createElement('a');
        if (link.download !== undefined) {
          const url = URL.createObjectURL(blob);
          link.setAttribute('href', url);
          link.setAttribute('download', exportedFilenmae);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      }
    }

    this.onMenuClose();
  }

  onInitLearnData() {
    this.onMenuClose();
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
          <MenuItem onClick={this.onLearnData}>Learn data</MenuItem>
          <MenuItem onClick={this.onTemplateDownload}>
            Download template
          </MenuItem>
          <MenuItem
            className={styles.WarningText}
            onClick={this.onInitLearnData}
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
