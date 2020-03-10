import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Icon } from 'antd';
import { fetchFileData, resetFileData } from '../../actions';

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
        title: 'Company',
        field: 'company_name',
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
          headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
          maxBodyHeight: '60vh',
          minBodyHeight: '60vh',
          pageSize: 10,
          paginationType: 'stepped',
          rowStyle: rowData => ({
            backgroundColor: (rowData && rowData.tableData.id === this.props.selectedRow) ? '#e6ebf5' : '#ffffff',
            borderLeft: (rowData && rowData.tableData.id === this.props.selectedRow) ? '0.3em solid #3f51b5' : 'none',
          }),
          search: true
        }}
        onChangePage={() => {
          this.props.onRowSelect(null);
          this.props.resetFileData();
        }}
        onRowClick={(_e, data) => {
          const type = this.props.columns === 'SCENARIOS_COLUMN' ? 'scenario' : 'resource';
          this.props.onRowSelect(data.tableData.id);
          this.props.fetchFileData(type, data.id);
        }}
        title={<h1><Icon type='file' /> List of {this.props.columns === 'SCENARIOS_COLUMN' ? 'Scenarios' : 'Resources'}</h1>}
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

export default connect(mapStateToProps, { fetchFileData, resetFileData })(ContentsTable);