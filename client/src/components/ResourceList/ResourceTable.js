import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Icon } from 'antd';
import { fetchResourceData, resetResourceData } from '../../actions';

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

class ContentsTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.onRowSelect = this.onRowSelect.bind(this);
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  render() {
    return (
      <MaterialTable
        columns={columns}
        data={this.props.resources.data}
        isLoading={this.props.resources.is_fetching}
        localization={{
          toolbar: {
            searchPlaceholder: 'Content Name'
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
          this.props.resetResourceData();
        }}
        onRowClick={(_e, data) => {
          this.onRowSelect(data.tableData.id);
          this.props.fetchResourceData(data.id);
        }}
        title={<h1><Icon type='file' /> List of Resources</h1>}
      />
    );
  }
}

const mapStateToProps = ({ resources }) => {
  return {
    resources
  };
};

export default connect(mapStateToProps, { fetchResourceData, resetResourceData })(ContentsTable);