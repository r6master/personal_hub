import React, { Component } from 'react';
import { compose } from 'redux';
import MaterialTable from 'material-table';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';

const style = { 'marginTop': '1em', 'marginBottom': '2em' };

class GuideTable extends Component {
  render() {
    return (
      <MaterialTable
        actions={this.props.actions}
        columns={this.props.columns}
        data={this.props.data}
        isLoading={this.props.isLoading}
        localization={{ toolbar: { searchPlaceholder: 'Search' } }}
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
        onRowClick={(_e, data) => this.props.onRowClick(data)}
        style={style}
        title={null}
      />
    );
  }
}

export default compose(checkModules, requireAuth)(GuideTable);