import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { resetGuideData } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';

const style = { 'marginTop': '1em', 'marginBottom': '2em' };

class GuideTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null
    };
    this.onRowSelect = this.onRowSelect.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.guide.data.id && !this.props.guide.data.id) {
      this.onRowSelect(null);
    }
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  render() {
    return (
      <MaterialTable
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
            backgroundColor: (rowData && rowData.tableData.id === this.state.selectedRow) ? '#e6ebf5' : '#ffffff',
            borderLeft: (rowData && rowData.tableData.id === this.state.selectedRow) ? '0.3em solid #3f51b5' : 'none',
          }),
          search: true
        }}
        onRowClick={(_e, data) => {
          this.onRowSelect(data.tableData.id);
          this.props.onRowClick(data);
        }}
        style={style}
        title={null}
      />
    );
  }
}

function mapStateToProps({ guide }) {
  return {
    guide
  };
};

export default compose(checkModules, requireAuth, connect(mapStateToProps, { resetGuideData }))(GuideTable);