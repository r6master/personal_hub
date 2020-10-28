import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable from 'material-table';
import { Empty, Tabs, notification } from 'antd';
import axios from 'axios';
import Loader from '../Loader';
import ResourceCardView from '../ResourceCardView';
import { getBase64Async } from '../../utils/getBase64Async';
import { authorizeRequest } from '../../utils/token';
import AddResourceModal from '../Modals/AddResourceModal';
import {
  addResource,
  fetchResourceList,
  resetAddResource,
  resetResourceData,
  resetResourceList,
  searchResource,
} from '../../actions';

const { TabPane } = Tabs;
const styles = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' },
  container: {
    height: '100%',
    backgroundColor: '#ffffff',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
  },
  image: {
    width: '60px',
    height: '60px',
    // borderRadius: '50%',
    objectFit: 'contain',
  },
  imageContainer: {
    width: '100%',
    height: '8rem',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  column: {
    margin: '1rem 0',
  },
};
const TABPANE = [
  { tab: 'Model', key: 'model' },
  { tab: 'Video', key: 'video' },
  { tab: 'Image', key: 'image' },
  { tab: 'Audio', key: 'audio' },
  { tab: 'PDF', key: 'pdf' },
  { tab: 'Etc', key: 'etc' },
];
const components = {
  OverlayLoading: props => <Loader {...props} delay={500} height='100%' />,
};

class ResourceTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      attach: [],
      isSubmitting: false,
      page: 0,
      pageSize: 10,
      selectedRow: null,
      tab: 'model',
    };
    this.onAttachChange = this.onAttachChange.bind(this);
    this.onAttachReset = this.onAttachReset.bind(this);
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onRowSelect = this.onRowSelect.bind(this);
    this.onTabChange = this.onTabChange.bind(this);
    this.handleRowStyle = this.handleRowStyle.bind(this);
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleImageError = this.handleImageError.bind(this);
    this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
    this.handlePageChange = this.handlePageChange.bind(this);
    this.handleRowsPerPageChange = this.handleRowsPerPageChange.bind(this);
    this.tableRef = React.createRef();
  }

  async componentDidUpdate(prevProps, prevState) {
    if (prevProps.length > 0 && this.props.length === 0) {
      this.onRowSelect(null);
    }
    if (prevState.page !== this.state.page) {
      this.tableRef.current.onQueryChange();
    }
    if (prevState.tab !== this.state.tab) {
      if (this.props.viewMode === 'table') {
        this.tableRef.current.onQueryChange();
      } else {
        this.props.fetchResourceList({
          type: this.state.tab,
          page: this.state.page,
          limit: this.state.pageSize,
        });
      }
    }
    if (!prevProps.resources.is_added && this.props.resources.is_added) {
      this.tableRef.current.onQueryChange();
    }
    if (!prevProps.resources.is_deleted && this.props.resources.is_deleted) {
      this.tableRef.current.onQueryChange();
    }
    if (!prevProps.resources.is_updated && this.props.resources.is_updated) {
      this.tableRef.current.onQueryChange();
    }
  }

  componentWillUnmount() {
    this.props.resetResourceList();
  }

  onRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  onTabChange(type) {
    this.setState({ tab: type, page: 0 });
    this.onRowSelect(null);
  }

  onAttachChange(attach) {
    this.setState({ attach });
  }

  onAttachReset() {
    this.setState({ attach: [] });
  }

  onFormSubmit() {
    const { form } = this.formRef.props;
    form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });

        if (this.state.attach.length === 0) {
          this.setState({ isSubmitting: false });
          return notification.warning({
            message: 'You must attach at least one file',
          });
        }

        const { id, company_id } = this.props.current_user.data;
        const { title, description, privacy_level } = value;
        const { name, originFileObj, type } = this.state.attach[0];

        const formData = {
          company_id,
          description,
          name,
          privacy_level,
          title,
          type,
          blob: await getBase64Async(originFileObj),
          time_updated: new Date().toUTCString(),
          updator_id: id,
        };
        try {
          let request;
          if (value.privacy_level === '224f542f-5389-4417-be6d-75c5b09e0ff5') {
            if (this.props.resource_group.data.length > 0) {
              request = await axios.post(
                '/api/resource',
                formData,
                authorizeRequest()
              );
              await axios.post(
                '/api/resource_group_info',
                {
                  resource_id: request.data.id,
                  groups: this.props.resource_group.data,
                },
                authorizeRequest()
              );
            } else {
              this.setState({ isSubmitting: false });
              return notification.warning({
                message: 'You must select at least one group for this resource',
              });
            }
          } else {
            request = await axios.post(
              '/api/resource',
              formData,
              authorizeRequest()
            );
          }
          this.props.onResourceModalClose();
          this.props.addResource();
          this.onTabChange(request.data.file_type);
          notification.success({ message: 'Resource has been added' });
          this.props.resetAddResource();
        } catch (err) {
          notification.error({ message: 'Resource could not be added' });
          this.props.onResourceModalClose();
        }

        this.setState({ attach: [], isSubmitting: false });
      }
    });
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
      this.onRowSelect(data.tableData.id);
      this.props.onRowClick(data.id);
    }
  }

  handlePageChange(value) {
    this.setState({ page: value });
  }

  handleRowsPerPageChange(value) {
    this.setState({ pageSize: value });
  }

  handleImageError(e) {
    e.target.onerror = null;
    e.target.src = '/icon/image.png';
  }

  async handleTableDataFetch({ search }) {
    let request;
    if (search) {
      request = await this.props.searchResource(this.state.tab, search);
    } else {
      request = await this.props.fetchResourceList({
        type: this.state.tab,
        page: this.state.page,
        limit: this.state.pageSize,
      });
    }
    // this.props.resetResourceData(); -- revert back if necessary
    this.setState({ selectedRow: null });
    return {
      data: request.payload.results,
      page: parseInt(request.payload.page),
      limit: parseInt(request.payload.limit),
      totalCount: parseInt(request.payload.total_count),
    };
  }

  getTableColumns() {
    return [
      // {
      //   title: '',
      //   field: 'url',
      //   render: ({ thumbnail_url, type, url }) => {
      //     if (type === 'image') {
      //       if (thumbnail_url) {
      //         return (
      //           <div style={styles.imageContainer}>
      //             <img
      //               alt='thumbnail'
      //               src={`/${thumbnail_url}`}
      //               onError={this.handleImageError}
      //               style={styles.image}
      //             />
      //           </div>
      //         );
      //       } else {
      //         return (
      //           <div style={styles.imageContainer}>
      //             <img
      //               alt='thumbnail'
      //               src={`/${url}`}
      //               onError={this.handleImageError}
      //               style={styles.image}
      //             />
      //           </div>
      //         );
      //       }
      //     }

      //     if (thumbnail_url) {
      //       return <Avatar src={`/${thumbnail_url}`} />;
      //     }

      //     return (
      //       <div style={styles.imageContainer}>
      //         <img
      //           alt='thumbnail'
      //           src={`/icon/${type}.png`}
      //           style={styles.image}
      //         />
      //       </div>
      //     );
      //   },
      // },
      {
        title: 'TITLE',
        field: 'title',
        cellStyle: {
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          maxWidth: 100,
        },
      },
      {
        title: 'DESCRIPTION',
        field: 'description',
        cellStyle: {
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          maxWidth: 100,
        },
        searchable: false,
      },
      {
        title: 'CREATOR',
        field: 'first_name',
        cellStyle: {
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          maxWidth: 100,
        },
        searchable: false,
      },
      {
        title: 'TYPE',
        field: 'type',
        searchable: false,
      },
    ];
  }

  getTableOptions() {
    return {
      debounceInterval: 500,
      draggable: false,
      headerStyle: styles.header,
      maxBodyHeight: this.props.height ? this.props.height : '60vh',
      minBodyHeight: this.props.height ? this.props.height : '60vh',
      pageSize: this.state.pageSize,
      pageSizeOptions: [5, 10, 25],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  getTableLocalization() {
    return {
      body: {
        emptyDataSourceMessage: !this.props.is_fetching &&
          this.props.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ),
      },
      toolbar: { searchPlaceholder: `Search ${this.state.tab}` },
    };
  }

  resourceFormRef = formRef => (this.formRef = formRef);

  renderTable() {
    return (
      <MaterialTable
        actions={this.props.actions}
        columns={this.getTableColumns()}
        components={components}
        data={this.handleTableDataFetch}
        isLoading={this.props.is_fetching}
        localization={this.getTableLocalization()}
        options={this.getTableOptions()}
        onChangePage={value => this.handlePageChange(value)}
        onChangeRowsPerPage={value => this.handleRowsPerPageChange(value)}
        onRowClick={this.handleRowClick}
        style={styles.table}
        tableRef={this.tableRef}
      />
    );
  }

  render() {
    return (
      <React.Fragment>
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
        <div style={styles.container}>
          {this.props.viewMode === 'table' ? (
            this.renderTable()
          ) : (
            <ResourceCardView />
          )}
        </div>
        {this.props.isVisible && (
          <AddResourceModal
            attach={this.state.attach}
            isSubmitting={this.state.isSubmitting}
            isVisible={this.props.isVisible}
            onAttachChange={this.onAttachChange}
            onAttachReset={this.onAttachReset}
            onFormSubmit={this.onFormSubmit}
            onResourceModalOpen={this.props.onResourceModalOpen}
            onResourceModalClose={this.props.onResourceModalClose}
            wrappedComponentRef={this.resourceFormRef}
          />
        )}
      </React.Fragment>
    );
  }
}

const mapStateToProps = ({
  current_user,
  resource,
  resources,
  resource_group,
}) => {
  return {
    current_user,
    resource_group,
    resources,
    length: Object.entries(resource.data).length,
  };
};

export default connect(mapStateToProps, {
  addResource,
  fetchResourceList,
  resetAddResource,
  resetResourceData,
  resetResourceList,
  searchResource,
})(ResourceTable);
