import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Card, Typography } from 'antd';
import { Menu, MenuItem } from '@material-ui/core';
import MaterialTable from 'material-table';
import Loader from '../../Loader';
import { updateAssignedGuide } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import styles from '../Style/MyJob.module.css';

const { Text } = Typography;

const style = {
  card: {
    height: '90%',
    overflowY: 'scroll',
    overflowWrap: 'break-word',
  },
  table: { marginBottom: '1em', boxShadow: 'none', marginTop: '1em' },
};

class MyJobDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      anchorEl: null,
      selectedReportData: {},
      selectedRow: null,
    };
    this.handleMenuOpen = this.handleMenuOpen.bind(this);
    this.handleMenuClose = this.handleMenuClose.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.my_job.data.guide_id !== this.props.my_job.data.guide_id) {
      this.setState({ selectedRow: null });
    }
  }

  handleMenuOpen(e, data) {
    this.setState({
      anchorEl: e.currentTarget,
      selectedReportData: data,
    });
  }

  handleMenuClose() {
    this.setState({ anchorEl: null });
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

  handleRowClick(_e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      this.setState({ selectedRow: data.tableData.id });
    }
  }

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <Typography>Select a row for detail</Typography>;
  }

  renderMyJobDetail(data) {
    const options = {
      actionsColumnIndex: -1,
      debounceInterval: 500,
      draggable: false,
      headerStyle: {
        backgroundColor: '#1890ff',
        color: '#ffffff',
        maxWidth: 100,
        minWidth: 100,
      },
      paging: false,
      rowStyle: this.handleRowStyle,
      search: false,
      showTitle: false,
      toolbar: false,
    };
    const localization = {
      body: {
        emptyDataSourceMessage: !this.props.is_fetching_users &&
          this.props.my_job.data.time_finished.length === 0 && (
            <span>There are no reports for this job</span>
          ),
      },
      header: { actions: '' },
    };

    return (
      <React.Fragment>
        <Typography>
          <Text strong>Title: </Text>
          {data.title}
        </Typography>
        <Typography>
          <Text strong>Reports:</Text>
        </Typography>
        <MaterialTable
          actions={[
            rowData => {
              if (rowData.tableData.id === this.state.selectedRow) {
                return {
                  icon: 'more_vert',
                  iconProps: { color: 'action' },
                  tooltip: 'More',
                  onClick: (e, data) => this.handleMenuOpen(e, data),
                };
              }
            },
          ]}
          columns={[
            {
              title: 'CREATED',
              field: 'time_finish',
              render: ({ time_finish }) => (
                <span>{getLocalTime(time_finish).fullDate}</span>
              ),
            },
          ]}
          data={data.time_finished}
          isLoading={this.props.my_job.is_fetching}
          localization={localization}
          options={options}
          style={style.table}
          onRowClick={this.handleRowClick}
        />
      </React.Fragment>
    );
  }

  render() {
    const { data, is_fetching } = this.props.my_job;
    return (
      <React.Fragment>
        <Card
          bodyStyle={style.card}
          className={styles.DetailCard}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.guide_id && this.renderDefaultMessage()}
          {!is_fetching && data.guide_id && this.renderMyJobDetail(data)}
        </Card>
        <Menu
          keepMounted
          anchorEl={this.state.anchorEl}
          open={Boolean(this.state.anchorEl)}
          onClose={this.handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              this.props.history.push(
                `/report/view/id=${this.state.selectedReportData.report_id}&guide_id=${this.state.selectedReportData.guide_id}`
              );
              this.handleMenuClose();
            }}
          >
            View report
          </MenuItem>
        </Menu>
      </React.Fragment>
    );
  }
}

function mapStateToProps({ my_job }) {
  return {
    my_job,
  };
}

export default withRouter(
  connect(mapStateToProps, { updateAssignedGuide })(MyJobDetailCard)
);
