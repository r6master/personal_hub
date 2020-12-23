import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable, {
  MTableBody,
  MTableBodyRow,
  MTableToolbar,
} from 'material-table';
import { Tooltip } from '@material-ui/core';
import { Avatar, Button, Card, Col, Empty, Select } from 'antd';
import Loader from '../Loader';
import {
  fetchGuideData,
  fetchGuideList,
  resetGuideData,
  resetGuideList,
} from '../../actions';
import styles from './GuideTable.module.css';

const columnStyle = {
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  minWidth: 100,
  maxWidth: 100,
};
const columns = [
  {
    title: 'TITLE',
    field: 'title',
    headerStyle: { ...columnStyle, minWidth: 450, maxWidth: 450 },
    cellStyle: { ...columnStyle, minWidth: 450, maxWidth: 450 },
  },
  {
    title: 'DESCRIPTION',
    field: 'description',
    cellStyle: { ...columnStyle, minWidth: 150, maxWidth: 150 },
    searchable: false,
  },
  {
    title: 'CREATOR',
    render: ({ first_name, last_name, profile_url }) =>
      profile_url ? (
        <Tooltip title={`${first_name} ${last_name}`}>
          <Avatar className={styles.Avatar} src={`/${profile_url}`} size={24} />
        </Tooltip>
      ) : (
        <Tooltip title={`${first_name} ${last_name}`}>
          <Avatar className={styles.Avatar} size={24}>
            {first_name[0].toUpperCase()}
            {last_name[0].toUpperCase()}
          </Avatar>
        </Tooltip>
      ),
    headerStyle: columnStyle,
    cellStyle: columnStyle,
    searchable: false,
  },
  {
    title: 'PRIVACY LEVEL',
    field: 'privacy_level',
    headerStyle: { ...columnStyle, minWidth: 150, maxWidth: 150 },
    searchable: false,
    render: ({ privacy_level }) => {
      if (privacy_level === '1f2e980f-c997-47f8-b018-435ab980e5d8') {
        return <span>PUBLIC</span>;
      } else if (privacy_level === 'b51529fa-4f5c-4e3f-96a7-347c3bdff769') {
        return <span>COMPANY</span>;
      } else {
        return <span>GROUP</span>;
      }
    },
  },
  {
    title: 'TYPE',
    field: 'type',
    headerStyle: columnStyle,
    searchable: false,
  },
];
const tableStyles = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' },
  hiddenHeader: { display: 'none ' },
};

const { Option } = Select;

class GuideTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null,
      selectedGuideType: null,
      selectedPrivacyLevel: null,
      viewMode: 'unordered-list',
    };
    this.onRowSelect = this.onRowSelect.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleDoubleClick = this.handleDoubleClick.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
    this.handleGuideTypeSelect = this.handleGuideTypeSelect.bind(this);
    this.handlePrivacyLevelSelect = this.handlePrivacyLevelSelect.bind(this);
    this.handleViewModeClick = this.handleViewModeClick.bind(this);
    this.tableRef = React.createRef();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.guides.length !== this.props.guides.length) {
      this.onRowSelect(null);
    }
    if (!prevProps.guides.is_deleted && this.props.guides.is_deleted) {
      this.tableRef.current.onQueryChange();
    }
  }

  componentWillUnmount() {
    this.props.resetGuideList();
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  handleRowClick(_e, data) {
    if (this.state.selectedRow !== data.tableData.id) {
      this.onRowSelect(data.tableData.id);
      this.props.onRowClick(data);
    }
  }

  handleDoubleClick(id) {
    return this.props.history.push(`/guide/view/${id}`);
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

  async handleTableDataFetch(query) {
    const request = await this.props.fetchGuideList({
      type: this.state.selectedGuideType,
      privacy_level: this.state.selectedPrivacyLevel,
      keyword: query.search,
      page: query.page,
      limit: query.pageSize,
    });
    this.props.resetGuideData();
    this.setState({ selectedRow: null });
    return {
      data: request.results,
      page: parseInt(request.page),
      limit: parseInt(request.limit),
      totalCount: parseInt(request.total_count),
    };
  }

  handleGuideTypeSelect(type) {
    this.setState({ selectedGuideType: type });
    this.tableRef.current.state.query.page = 0;
    this.tableRef.current.onQueryChange();
  }

  handlePrivacyLevelSelect(type) {
    this.setState({ selectedPrivacyLevel: type });
    this.tableRef.current.state.query.page = 0;
    this.tableRef.current.onQueryChange();
  }

  handleViewModeClick() {
    this.setState(prevState => {
      if (prevState.viewMode === 'unordered-list') {
        return {
          viewMode: 'table',
        };
      } else {
        return {
          viewMode: 'unordered-list',
        };
      }
    });
  }

  getTableOptions() {
    return {
      debounceInterval: 500,
      draggable: false,
      emptyRowsWhenPaging: false,
      headerStyle:
        this.state.viewMode === 'unordered-list'
          ? tableStyles.header
          : tableStyles.hiddenHeader,
      maxBodyHeight: '70vh',
      minBodyHeight: '70vh',
      pageSize: 10,
      pageSizeOptions: [5, 10, 25],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      selectedRow: null,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  getTableComponents() {
    return {
      OverlayLoading: props => <Loader {...props} delay={500} height='100%' />,
      Row: props => (
        <MTableBodyRow
          {...props}
          onDoubleClick={() => this.handleDoubleClick(props.data.id)}
        />
      ),
      Body: props => {
        if (this.state.viewMode === 'unordered-list') {
          return <MTableBody {...props} />;
        } else {
          if (this.props.guides.data.length === 0) {
            return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
          }

          return this.props.guides.data.map(data => {
            const { id, title, type } = data;
            return (
              <Col span={6} key={id} className={styles.Column}>
                <Card
                  hoverable
                  className={
                    this.state.selectedRow === data.tableData?.id
                      ? styles.SelectedCard
                      : ''
                  }
                  onClick={e => this.handleRowClick(e, data)}
                  onDoubleClick={() => this.handleDoubleClick(id)}
                  cover={
                    <img
                      alt='thumbnail'
                      src='/icon/model.png'
                      className={styles.IconImage}
                    />
                  }
                >
                  <Card.Meta title={title} description={type} />
                </Card>
              </Col>
            );
          });
        }
      },
      Toolbar: props => (
        <div className={styles.Toolbar}>
          <MTableToolbar {...props} />
          <div>
            <Select
              showArrow
              className={styles.SelectInput}
              defaultValue='ALL'
              value={this.state.selectedGuideType}
              onSelect={this.handleGuideTypeSelect}
            >
              <Option value={null}>ALL</Option>
              <Option value='PROCEDURE'>PROCEDURE</Option>
              <Option value='CHECKLIST'>CHECKLIST</Option>
            </Select>
            <Select
              showArrow
              className={styles.SelectInput}
              defaultValue='ALL'
              value={this.state.selectedPrivacyLevel}
              onSelect={this.handlePrivacyLevelSelect}
            >
              <Option value={null}>ALL</Option>
              <Option value='1f2e980f-c997-47f8-b018-435ab980e5d8'>
                PUBLIC
              </Option>
              <Option value='b51529fa-4f5c-4e3f-96a7-347c3bdff769'>
                COMPANY
              </Option>
              <Option value='224f542f-5389-4417-be6d-75c5b09e0ff5'>
                GROUP
              </Option>
            </Select>
            <Tooltip
              title={
                this.state.viewMode === 'unordered-list'
                  ? 'Card View'
                  : 'List View'
              }
            >
              <Button
                className={styles.ViewModeBtn}
                shape='circle'
                size='large'
                icon={
                  this.state.viewMode === 'unordered-list'
                    ? 'table'
                    : 'unordered-list'
                }
                onClick={this.handleViewModeClick}
              />
            </Tooltip>
          </div>
        </div>
      ),
    };
  }

  render() {
    return (
      <React.Fragment>
        <MaterialTable
          columns={columns}
          components={this.getTableComponents()}
          data={this.handleTableDataFetch}
          isLoading={this.props.guides.is_fetching}
          localization={{
            body: {
              emptyDataSourceMessage: !this.props.guides.is_fetching &&
                this.props.length === 0 && (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
            },
          }}
          options={this.getTableOptions()}
          onRowClick={this.handleRowClick}
          style={tableStyles.table}
          tableRef={this.tableRef}
        />
      </React.Fragment>
    );
  }
}

function mapStateToProps({ guides }) {
  return {
    guides,
  };
}

export default withRouter(
  connect(mapStateToProps, {
    fetchGuideData,
    fetchGuideList,
    resetGuideData,
    resetGuideList,
  })(GuideTable)
);
