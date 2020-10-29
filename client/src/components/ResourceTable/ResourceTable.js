import React, { Component } from 'react';
import { connect } from 'react-redux';
import MaterialTable, { MTableBody } from 'material-table';
import { Card, Empty, Tabs, notification, Col } from 'antd';
import axios from 'axios';
import Loader from '../Loader';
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
import styles from './ResourceTable.module.css';

const tableStyles = {
  header: { backgroundColor: '#1890ff', color: '#ffffff' },
  table: { marginBottom: '1em', boxShadow: 'none' },
};
const { TabPane } = Tabs;
const TABPANE = [
  { tab: 'Model', key: 'model' },
  { tab: 'Video', key: 'video' },
  { tab: 'Image', key: 'image' },
  { tab: 'Audio', key: 'audio' },
  { tab: 'PDF', key: 'pdf' },
  { tab: 'Etc', key: 'etc' },
];

class ResourceTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      attach: [],
      isSubmitting: false,
      page: 0,
      pageSize: 10,
      selectedRow: null,
      selectedResourceType: 'model',
    };
    this.handleAttachChange = this.handleAttachChange.bind(this);
    this.handleAttachReset = this.handleAttachReset.bind(this);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleRowSelect = this.handleRowSelect.bind(this);
    this.handleTabChange = this.handleTabChange.bind(this);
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
      this.handleRowSelect(null);
    }
    if (prevState.page !== this.state.page) {
      this.tableRef.current.onQueryChange();
    }
    if (prevState.pageSize !== this.state.pageSize) {
      this.tableRef.current.onQueryChange();
    }
    if (prevState.selectedResourceType !== this.state.selectedResourceType) {
      this.tableRef.current.onQueryChange();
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

  handleRowSelect(index) {
    this.setState({ selectedRow: index });
  }

  handleTabChange(type) {
    this.setState({ selectedResourceType: type, page: 0 });
    this.handleRowSelect(null);
  }

  handleAttachChange(attach) {
    this.setState({ attach });
  }

  handleAttachReset() {
    this.setState({ attach: [] });
  }

  handleFormSubmit() {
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
          this.handleTabChange(request.data.file_type);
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
      this.handleRowSelect(data.tableData.id);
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
      request = await this.props.searchResource({
        type: this.state.selectedResourceType,
        keyword: search,
      });
    } else {
      request = await this.props.fetchResourceList({
        type: this.state.selectedResourceType,
        page: this.state.page,
        limit: this.state.pageSize,
      });
    }
    // this.props.resetResourceData(); -- revert back if necessary
    this.setState({ selectedRow: null });
    return {
      data: request.results,
      page: parseInt(request.page),
      limit: parseInt(request.limit),
      totalCount: parseInt(request.total_count),
    };
  }

  getTableColumns() {
    if (this.props.viewMode === 'unordered-list') {
      return [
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
    } else {
      return [];
    }
  }

  getTableOptions() {
    return {
      debounceInterval: 500,
      draggable: false,
      headerStyle: tableStyles.header,
      maxBodyHeight: this.props.height ? this.props.height : '60vh',
      minBodyHeight: this.props.height ? this.props.height : '60vh',
      pageSize: this.state.pageSize,
      pageSizeOptions: [5, 10, 25],
      paginationType: 'normal',
      rowStyle: this.handleRowStyle,
      selectedRow: null,
      search: true,
      searchFieldAlignment: 'left',
      showTitle: false,
    };
  }

  getTableLocalization() {
    return {
      body: {
        emptyDataSourceMessage: this.props.length === 0 && (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ),
      },
      toolbar: {
        searchPlaceholder: `Search ${this.state.selectedResourceType}`,
      },
    };
  }

  getTableComponents() {
    return {
      OverlayLoading: props => <Loader {...props} delay={500} height='100%' />,
      Body: props => {
        if (this.props.viewMode === 'unordered-list') {
          return <MTableBody {...props} />;
        } else {
          return this.renderCard();
        }
      },
    };
  }

  resourceFormRef = formRef => (this.formRef = formRef);

  renderCard() {
    if (this.props.resources.data.length === 0) {
      return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
    }

    return this.props.resources.data.map(
      ({ id, title, thumbnail_url, type, url }) => {
        const getImageSrc = () => {
          if (type === 'image') {
            return `/${url}`;
          }
          if (thumbnail_url) {
            return `/${thumbnail_url}`;
          }
          return `/icon/${type}.png`;
        };

        return (
          <Col span={6} key={id} className={styles.Column}>
            <Card
              hoverable
              onClick={() => this.props.onRowClick(id)}
              cover={
                <div className={styles.ImageContainer}>
                  <img
                    alt='thumbnail'
                    onError={this.handleImageError}
                    src={getImageSrc()}
                    className={styles.Image}
                  />
                </div>
              }
            >
              <Card.Meta title={title} description={type} />
            </Card>
          </Col>
        );
      }
    );
  }

  render() {
    return (
      <React.Fragment>
        <Tabs
          activeKey={this.state.selectedResourceType}
          animated={false}
          type='card'
          onChange={this.handleTabChange}
        >
          {TABPANE.map(({ tab, key }) => (
            <TabPane tab={tab} key={key} />
          ))}
        </Tabs>
        <div className={styles.Container}>
          <MaterialTable
            actions={this.props.actions}
            columns={this.getTableColumns()}
            components={this.getTableComponents()}
            data={this.handleTableDataFetch}
            localization={this.getTableLocalization()}
            options={this.getTableOptions()}
            onChangePage={this.handlePageChange}
            onChangeRowsPerPage={this.handleRowsPerPageChange}
            onRowClick={this.handleRowClick}
            style={tableStyles.table}
            tableRef={this.tableRef}
          />
        </div>
        {this.props.isVisible && (
          <AddResourceModal
            attach={this.state.attach}
            isSubmitting={this.state.isSubmitting}
            isVisible={this.props.isVisible}
            onAttachChange={this.handleAttachChange}
            onAttachReset={this.handleAttachReset}
            onFormSubmit={this.handleFormSubmit}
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
