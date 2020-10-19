import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Empty } from 'antd';
import MaterialTable from 'material-table';

class DataTable extends Component {
  constructor(props) {
    super(props);
    this.state = { selectedRow: null };
    this.onRowSelect = this.onRowSelect.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
  }

  componentDidMount() {
    if (
      this.props.history.location.pathname === '/company/list' &&
      !this.props.current_user.data.is_system_admin
    )
      this.setState({ selectedRow: 0 });
  }

  componentDidUpdate(prevProps) {
    if (prevProps.data.length !== this.props.data.length)
      this.onRowSelect(null);
    if (prevProps.filtered_company_id !== this.props.filtered_company_id)
      this.onRowSelect(null);
  }

  componentWillUnmount() {
    this.props.onComponentUnmount && this.props.onComponentUnmount();
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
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

  handleRowClick(e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      if (this.props.canDblClick) {
        e.target.ondblclick = () =>
          this.props.history.push(
            `/report/view/id=${data.report_id}&guide_id=${data.id}`
          );
      }
      this.onRowSelect(data.tableData.id);
      this.props.onRowClick && this.props.onRowClick(data);
    }
  }

  getTableOptions() {
    return {
      debounceInterval: 500,
      draggable: false,
      headerStyle: { backgroundColor: '#1890ff', color: '#ffffff' },
      maxBodyHeight: this.props.height ? this.props.height : '60vh',
      minBodyHeight: this.props.height ? this.props.height : '60vh',
      pageSize: 10,
      pageSizeOptions: [],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  render() {
    return (
      <MaterialTable
        actions={this.props.actions}
        columns={this.props.columns}
        data={this.props.data}
        isLoading={this.props.isLoading}
        localization={{
          body: {
            emptyDataSourceMessage: (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ),
          },
        }}
        options={this.getTableOptions()}
        onRowClick={this.handleRowClick}
        style={{ marginBottom: '1em', boxShadow: 'none' }}
      />
    );
  }
}

function mapStateToProps({ current_user, filtered_company_id }) {
  return {
    current_user,
    filtered_company_id,
  };
}

export default withRouter(connect(mapStateToProps)(DataTable));
