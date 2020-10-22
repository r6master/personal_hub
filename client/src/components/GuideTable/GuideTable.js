import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable from 'material-table';
import { Empty, Select } from 'antd';
import Loader from '../Loader';
import {
  fetchGuideData,
  fetchGuideList,
  resetGuideData,
  resetGuideList,
  searchGuide,
} from '../../actions';
import styles from './GuideTable.module.css';

const { Option } = Select;
const tableStyle = {
  marginBottom: '1em',
  boxShadow: 'none',
};
const columnStyle = {
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  minWidth: 100,
  maxWidth: 100,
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
    headerStyle: columnStyle,
    cellStyle: columnStyle,
    searchable: false,
  },
  {
    title: 'CREATOR',
    field: 'first_name',
    headerStyle: columnStyle,
    cellStyle: columnStyle,
    searchable: false,
  },
  {
    title: 'TYPE',
    field: 'type',
    headerStyle: columnStyle,
    cellStyle: columnStyle,
    searchable: false,
  },
  {
    title: 'PRIVACY LEVEL',
    field: 'privacy_level',
    headerStyle: columnStyle,
    cellStyle: columnStyle,
    render: ({ privacy_level }) => {
      if (privacy_level === '1f2e980f-c997-47f8-b018-435ab980e5d8') {
        return <span>PUBLIC</span>;
      } else if (privacy_level === 'b51529fa-4f5c-4e3f-96a7-347c3bdff769') {
        return <span>COMPANY</span>;
      } else {
        return <span>GROUP</span>;
      }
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
    this.state = { selectedRow: null, selectedGuideType: null };
    this.onRowSelect = this.onRowSelect.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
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
      request = await this.props.searchGuide({
        keyword: query.search,
        type: this.state.selectedGuideType,
      });
    } else {
      request = await this.props.fetchGuideList({
        page: query.page,
        limit: query.pageSize,
        type: this.state.selectedGuideType,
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

  handleSelect(type) {
    this.setState({ selectedGuideType: type });
    this.tableRef.current.onQueryChange();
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
      <React.Fragment>
        <Select
          showArrow
          className={styles.SelectInput}
          defaultValue='ALL'
          onSelect={this.handleSelect}
        >
          <Option value={null}>ALL</Option>
          <Option value='AR'>AR</Option>
          <Option value='PROCEDURE'>PROCEDURE</Option>
          <Option value='CHECKLIST'>CHECKLIST</Option>
        </Select>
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
          style={tableStyle}
          tableRef={this.tableRef}
        />
      </React.Fragment>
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
