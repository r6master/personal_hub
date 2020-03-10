import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Icon } from 'antd';
import { fetchJobList, fetchJobData, resetJobData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';

class JobTable extends Component {
  componentDidMount() {
    this.props.resetJobData();
    this.props.fetchJobList();
  }

  componentWillUnmount() {
    this.props.resetJobData();
  }

  renderJobTable() {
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
        title: 'Steps',
        render: ({ steps }) => steps.length,
        searchable: false
      },
      {
        title: 'Creator',
        field: 'creator_name',
        searchable: false
      },
      {
        title: 'Type',
        field: 'job_type',
        searchable: false
      },
      {
        title: 'Privacy Level',
        field: 'privacy_level',
        searchable: false
      }
    ];

    return (
      <MaterialTable
        columns={columns}
        data={this.props.job_list.data}
        isLoading={this.props.job_list.is_fetching}
        localization={{
          toolbar: {
            searchPlaceholder: 'Job Name'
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
          this.props.resetJobData();
        }}
        onRowClick={(_e, data) => {
          this.props.onRowSelect(data.tableData.id);
          this.props.fetchJobData(data.id);
        }}
        style={style}
        title={<h1><Icon type='file' /> List of Jobs</h1>}
      />
    );
  }

  render() {
    return this.renderJobTable();
  }
}

function mapStateToProps({ job_list }) {
  return {
    job_list
  }
}

export default compose(checkModules, requireAuth, connect(mapStateToProps, { fetchJobList, fetchJobData, resetJobData }))(JobTable);