import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable from 'material-table';
import { Empty } from 'antd';
import { fetchGuideData, fetchGuideList } from '../../actions';

const style = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em' }
};
const columns = [
  {
    title: 'TITLE',
    field: 'title'
  },
  {
    title: 'DESCRIPTION',
    field: 'description',
    cellStyle: { textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: 200 },
    searchable: false
  },
  {
    title: 'CREATOR',
    field: 'first_name',
    searchable: false
  },
  {
    title: 'TYPE',
    field: 'type',
    searchable: false
  }
];

class GuideTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.onRowSelect = this.onRowSelect.bind(this);
  }

  componentDidMount() {
    this.props.fetchGuideList();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.guides.data.length !== this.props.guides.data.length) this.onRowSelect(null);
    if (prevProps.filtered_company !== this.props.filtered_company) this.onRowSelect(null);
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  render() {
    return (
      <MaterialTable
        columns={columns}
        data={this.props.guides.data}
        isLoading={this.props.guides.is_fetching}
        localization={{
          body: { emptyDataSourceMessage: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> },
          toolbar: { searchPlaceholder: 'Search' }
        }}
        options={{
          draggable: false,
          headerStyle: style.header,
          maxBodyHeight: '84vh',
          minBodyHeight: '84vh',
          pageSize: 10,
          paginationType: 'stepped',
          rowStyle: rowData => ({
            backgroundColor: (rowData && rowData.tableData.id === this.state.selectedRow) ? '#e6f7ff' : '#ffffff',
            borderLeft: (rowData && rowData.tableData.id === this.state.selectedRow) ? '0.3em solid #1890ff' : 'none',
          }),
          search: true,
          searchFieldAlignment: 'left',
          showTitle: false
        }}
        onRowClick={(e, data) => {
          if (this.state.selectedRow !== data.tableData.id) {
            if (this.props.canDblClick) e.target.ondblclick = () => this.props.history.push(`/guide/view/${data.id}`);
            this.onRowSelect(data.tableData.id);
            this.props.onRowClick(data);
          }
        }}
        style={style.table}
      />
    );
  }
}

function mapStateToProps({ filtered_company, guides }) {
  return {
    filtered_company,
    guides
  };
};

export default withRouter(connect(mapStateToProps, { fetchGuideData, fetchGuideList })(GuideTable));