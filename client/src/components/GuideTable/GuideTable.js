import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable from 'material-table';
import { Empty } from 'antd';
import Loader from '../Loader';
import {
  fetchGuideData,
  fetchGuideList,
  resetGuideData,
  resetGuideList,
  searchGuide,
} from '../../actions';

const styles = { table: { marginBottom: '1em', boxShadow: 'none' } };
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
    title: 'CREATOR',
    field: 'first_name',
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
    title: 'TYPE',
    field: 'type',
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
const components = {
  OverlayLoading: props => <Loader {...props} delay={500} height='100%' />,
};

class GuideTable extends Component {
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
    if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
      this.onRowSelect(null);
    }
    if (!prevProps.is_deleted && this.props.is_deleted) {
      this.tableRef.current.onQueryChange();
    }
  }

  componentWillUnmount() {
    this.props.resetGuideList();
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  handleRowClick(e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      if (this.props.canDblClick) {
        e.target.ondblclick = () => {
          this.props.history.push(`/guide/view/${data.id}`);
        };
      }
      this.onRowSelect(data.tableData.id);
      this.props.onRowClick(data);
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
      request = await this.props.searchGuide(query.search);
    } else {
      request = await this.props.fetchGuideList({
        page: query.page,
        limit: query.pageSize,
      });
    }
    this.props.resetGuideData();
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
      selectedRow: null,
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
        style={styles.table}
        tableRef={this.tableRef}
      />
    );
  }
}

function mapStateToProps({ filtered_company_id, guides }) {
  return {
    filtered_company_id,
    is_deleted: guides.is_deleted,
    is_fetching: guides.is_fetching,
    length: guides.data.length,
  };
}

export default withRouter(
  connect(mapStateToProps, {
    fetchGuideData,
    fetchGuideList,
    resetGuideData,
    resetGuideList,
    searchGuide,
  })(GuideTable)
);
