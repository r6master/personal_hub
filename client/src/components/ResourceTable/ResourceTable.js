import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Empty, Tabs } from 'antd';
import AddResourceModal from '../Modals/AddResourceModal';
import { fetchResourceList, resetResourceData } from '../../actions';

const style = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' },
  container: {
    height: '99%',
    backgroundColor: '#ffffff',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)'
  }
};
const columns = [
  {
    title: 'TITLE',
    field: 'title'
  },
  {
    title: 'DESCRIPTION',
    field: 'description',
    cellStyle: { textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: 100 },
    searchable: false
  },
  {
    title: 'CREATOR',
    field: 'first_name',
    searchable: false
  },
  {
    title: 'TYPE',
    field: 'type',
    searchable: false
  }
];

const TABPANE = [
  { tab: 'Model', key: 'model' },
  { tab: 'Video', key: 'video' },
  { tab: 'Image', key: 'image' },
  { tab: 'PDF', key: 'pdf' },
  { tab: 'Etc', key: 'etc' },
];

const { TabPane } = Tabs;

class ResourceTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRow: null,
      tab: 'model'
    };
    this.onRowSelect = this.onRowSelect.bind(this);
    this.onTabChange = this.onTabChange.bind(this);
  }

  componentDidMount() {
    this.props.resetResourceData();
    this.props.fetchResourceList('model');
  }

  componentDidUpdate(prevProps) {
    if (Object.entries(prevProps.resource.data).length > 0 && Object.entries(this.props.resource.data).length === 0) {
      this.onRowSelect(null);
    }
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  onTabChange(type) {
    this.setState({ tab: type });
    this.onRowSelect(null);
    this.props.resetResourceData();
    this.props.fetchResourceList(type);
  }

  render() {
    return (
      <>
        <Tabs
          activeKey={this.state.tab}
          animated={false}
          type='card'
          onChange={this.onTabChange}
        >
          {TABPANE.map(({ tab, key }) => (
            <TabPane tab={tab} key={key} />
          ))}
        </Tabs>
        <div style={style.container}>
          <MaterialTable
            actions={this.props.actions}
            columns={columns}
            data={this.props.resources.data}
            isLoading={this.props.resources.is_fetching}
            localization={{
              body: { emptyDataSourceMessage: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> },
              toolbar: { searchPlaceholder: `Search ${this.state.tab}` }
            }}
            options={{
              draggable: false,
              headerStyle: style.header,
              maxBodyHeight: this.props.height ? this.props.height : '60vh',
              minBodyHeight: this.props.height ? this.props.height : '60vh',
              pageSize: 10,
              paginationType: 'normal',
              rowStyle: rowData => ({
                backgroundColor: (rowData && rowData.tableData.id === this.state.selectedRow) ? '#e6f7ff' : '#ffffff',
                borderLeft: (rowData && rowData.tableData.id === this.state.selectedRow) ? '0.3em solid #1890ff' : 'none',
              }),
              search: true,
              searchFieldAlignment: 'left',
              showTitle: false
            }}
            onRowClick={(_e, data) => {
              if (this.state.selectedRow !== data.tableData.id) {
                this.onRowSelect(data.tableData.id);
                this.props.onRowClick(data);
              }
            }}
            style={style.table}
          />
        </div>
        <AddResourceModal
          isVisible={this.props.isVisible}
          onResourceModalOpen={this.props.onResourceModalOpen}
          onResourceModalClose={this.props.onResourceModalClose}
          onTabChange={this.onTabChange}
        />
      </>
    );
  }
}

const mapStateToProps = ({ resource, resources }) => {
  return {
    resource,
    resources
  };
};

export default connect(mapStateToProps, { fetchResourceList, resetResourceData })(ResourceTable);