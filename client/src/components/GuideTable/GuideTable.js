import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Icon } from 'antd';
import { fetchGuideList, fetchGuideData, resetGuideData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';

const style = { 'marginTop': '1em', 'marginBottom': '2em' };
const columns = [
  {
    title: 'ID',
    field: 'id',
    searchable: false
  },
  {
    title: 'Title',
    field: 'title'
  },
  {
    title: 'Description',
    field: 'description',
    searchable: false
  },
  {
    title: 'Creator',
    field: 'first_name',
    searchable: false
  },
  {
    title: 'Type',
    field: 'type',
    searchable: false
  },
  {
    title: 'Privacy Level',
    field: 'privacy_level',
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

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  render() {
    return (
      <MaterialTable
        columns={columns}
        data={this.props.guide_list.data}
        isLoading={this.props.guide_list.is_fetching}
        localization={{
          toolbar: {
            searchPlaceholder: 'Guide Name'
          }
        }}
        options={{
          draggable: false,
          headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
          maxBodyHeight: '60vh',
          minBodyHeight: '60vh',
          pageSize: 10,
          paginationType: 'stepped',
          rowStyle: rowData => ({
            backgroundColor: (rowData && rowData.tableData.id === this.state.selectedRow) ? '#e6ebf5' : '#ffffff',
            borderLeft: (rowData && rowData.tableData.id === this.state.selectedRow) ? '0.3em solid #3f51b5' : 'none',
          }),
          search: true
        }}
        onChangePage={() => {
          this.onRowSelect(null);
          this.props.resetGuideData();
        }}
        onRowClick={(_e, data) => {
          this.onRowSelect(data.tableData.id);
          this.props.onRowClick(data);
        }}
        style={style}
        title={<h1><Icon type='file' /> List of Guides</h1>}
      />
    );
  }
}

function mapStateToProps({ guide_list }) {
  return {
    guide_list
  }
}

export default compose(checkModules, requireAuth, connect(mapStateToProps, { fetchGuideList, fetchGuideData, resetGuideData }))(GuideTable);