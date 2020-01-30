import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { fetchFileData } from '../../actions';

class ContentsTable extends Component {
  renderContentsTable() {
    const SCENARIO_COLUMN = [
      {
        title: 'ID',
        field: 'id',
        searchable: false
      },
      {
        title: 'Name',
        field: 'name'
      },
      {
        title: 'Description',
        field: 'description',
        searchable: false
      },
      {
        title: 'Creator',
        field: 'creator_name',
        searchable: false
      },
      {
        title: 'Type',
        field: 'scenario_type',
        searchable: false
      },
      {
        title: 'Privacy Level',
        field: 'privacy_level',
        searchable: false
      }
    ];
    const RESOURCE_COLUMN = [
      {
        title: 'ID',
        field: 'id',
        searchable: false
      },
      {
        title: 'Name',
        field: 'name'
      },
      {
        title: 'Description',
        field: 'description',
        searchable: false
      },
      {
        title: 'Type',
        field: 'type_name',
        searchable: false
      }
    ];
    const columns = this.props.columns === 'SCENARIOS_COLUMN' ? SCENARIO_COLUMN : RESOURCE_COLUMN;

    return (
      <MaterialTable
        columns={columns}
        data={this.props.file_list.data}
        isLoading={this.props.file_list.is_fetching}
        localization={{
          toolbar: {
            searchPlaceholder: 'Content Name'
          }
        }}
        options={{
          draggable: false,
          headerStyle: { backgroundColor: '#f5f5f5' },
          pageSize: 10,
          paginationType: 'stepped',
          rowStyle: rowData => ({
            backgroundColor: (rowData && rowData.tableData.id === this.props.selectedRow) ? '#e7f7ff' : '#ffffff'
          }),
          search: true
        }}
        onChangePage={() => {
          this.props.onRowSelect(null);
          this.props.fetchFileData(null);
        }}
        onRowClick={(_e, data) => {
          this.props.onRowSelect(data.tableData.id);
          this.props.fetchFileData(data);
        }}
        title='List of Contents'
      />
    );
  }

  render() {
    return this.renderContentsTable();
  }
}

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileData })(ContentsTable);