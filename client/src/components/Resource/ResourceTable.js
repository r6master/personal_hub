import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { IconButton, Tooltip } from '@material-ui/core';
import AddIcon from '@material-ui/icons/Add';
import MaterialTable, { MTableBody, MTableToolbar, MTableBodyRow } from '@material-table/core';
// import MaterialTable, { MTableBody, MTableToolbar, MTableBodyRow } from 'material-table';
import { Button, Empty, Tabs, notification } from 'antd';
import axios from 'axios';
import Loader from '../Loader';
import { getBase64Async } from '../../utils/getBase64Async';
import { authorizeRequest } from '../../utils/token';
import ResourceCard from './ResourceCard';
import AddResourceModal from '../Modals/AddResourceModal';
import MenuIcon from './MenuIcon';
import {
    fetchResourceData,
    fetchResourceList,
    resetResourceData,
    resetResourceList,
} from '../../actions';
import styles from './Style/Resource.module.css';
import { Stack } from '@mui/material';
import { TableStack } from './Style/ResourceStyle';
import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';

const tableStyles = {
    header: { backgroundColor: '#1890ff', color: '#ffffff' },
    table: { marginBottom: '1em', boxShadow: 'none' },
    hiddenHeader: { display: 'none ' },
};
const TABPANE = [
    { tab: 'Model', key: 'model' },
    { tab: 'Video', key: 'video' },
    { tab: 'Image', key: 'image' },
    { tab: 'Audio', key: 'audio' },
    { tab: 'PDF', key: 'pdf' },
];
const COLUMNS = [
    {
        id: 'title',
        label: 'TITLE',
        minWidth: 300,
        maxWidth: 300,
        width: '15%',
        align: 'left',
    },
    {
        id: 'description',
        label: 'DESCRIPTION',
        minWidth: 150,
        maxWidth: 150,
        width: '15%',
        align: 'center',
    },
    {
        id: 'creator',
        label: 'CREATOR',
        maxWidth: 120,
        minWidth: 120,
        align: 'center',
    },
    {
        id: 'size',
        label: 'SIZE',
        maxWidth: 120,
        minWidth: 120,
        align: 'center',
    },
    {
        id: 'download_count',
        label: 'DOWNLOADS',
        maxWidth: 150,
        minWidth: 150,
        align: 'center',
    },
    {
        id: 'like_count',
        label: 'LIKES',
        maxWidth: 100,
        minWidth: 100,
        align: 'center',
    },
    {
        id: 'comment_count',
        label: 'COMMENTS',
        maxWidth: 100,
        minWidth: 100,
        align: 'center',
    },
];

const { TabPane } = Tabs;

class ResourceTable extends Component {
    constructor(props) {
        console.count('counter');
        super(props);
        this.state = {
            attach: [],
            isAddResourceModalVisible: false,
            isSubmitting: false,
            selectedRow: '',
            selectedResourceType: 'model',
            thumbnailFile: null,
            viewMode: 'unordered-list',

            data: null,
            page: 0,
            rowsPerPage: 10,
        };
        this.handleAttachChange = this.handleAttachChange.bind(this);
        this.handleAttachReset = this.handleAttachReset.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleRowSelect = this.handleRowSelect.bind(this);
        this.handleTabChange = this.handleTabChange.bind(this);
        this.handleThumbnailChange = this.handleThumbnailChange.bind(this);
        this.handleThumbnailReset = this.handleThumbnailReset.bind(this);
        this.handleResourceModalOpen = this.handleResourceModalOpen.bind(this);
        this.handleResourceModalClose = this.handleResourceModalClose.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleDoubleClick = this.handleDoubleClick.bind(this);
        this.handleImageError = this.handleImageError.bind(this);
        this.handleViewModeClick = this.handleViewModeClick.bind(this);
        this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
        this.handlePageChange = this.handlePageChange.bind(this);
        this.handleRowsPerPageChange = this.handleRowsPerPageChange.bind(this);
        this.onKeyPress = this.onKeyPress.bind(this);
        this.handleCancel = this.handleCancel.bind(this);

        this.tableRef = React.createRef();
    }

    componentDidUpdate(prevProps, prevState) {
        if (prevState.selectedResourceType !== this.state.selectedResourceType) {
            this.handleTableDataFetch({ limit: this.state.rowsPerPage });
        }
        if (prevState.page !== this.state.page) {
            this.handleTableDataFetch();
        }
        // 리소스 새로 추가시 리소스 리스트 재요청
        // if (!prevProps.resources.is_added && this.props.resources.is_added) {
        //     this.tableRef.current.onQueryChange();
        // }
        // 리소스 삭제시 리소스 리스트 재요청
        // if (!prevProps.resources.is_deleted && this.props.resources.is_deleted) {
        //     this.tableRef.current.onQueryChange();
        //     this.handleRowSelect(null);
        // }
        // 리소스 업데이트시 리소스 리스트 재요청
        // if (!prevProps.resources.is_updated && this.props.resources.is_updated) {
        //     this.tableRef.current.onQueryChange();
        // }
        // 리소스 좋아요 또는 좋아요 취소시 리소스 리스트 재요청
        // if (prevProps.resource.data.is_liked !== this.props.resource.data.is_liked) {
        //     this.tableRef.current.onQueryChange();
        // }
    }

    componentDidMount() {
        this.handleTableDataFetch();
    }

    componentWillUnmount() {
        this.props.resetResourceList();
    }

    shouldComponentUpdate(nextProps) {
        // 리소스 그룹 요청시 리소트 테이블 컴포넌트 렌더링 금지
        if (nextProps.resource_group.is_fetching !== this.props.resource_group.is_fetching) {
            return false;
        }

        // 리소스 요청시 테이블 렌더링 금지
        if (nextProps.resource.is_fetching !== this.props.resource.is_fetching) {
            return false;
        }

        return true;
    }

    handleRowSelect(index) {
        this.setState({ selectedRow: index });
    }

    handleResourceModalOpen() {
        this.setState({ isAddResourceModalVisible: true });
    }

    handleResourceModalClose() {
        this.setState({ isAddResourceModalVisible: false });
    }

    handleTabChange(type) {
        this.setState({ selectedResourceType: type, page: 0 });
        this.handleRowSelect(null);
        this.props.resetResourceData();

        // this.tableRef.current.state.query.page = 0;
        // this.tableRef.current.onQueryChange();
    }

    handleAttachChange(attach) {
        this.setState({ attach });
    }

    handleAttachReset() {
        this.setState({ attach: [] });
    }

    handleThumbnailChange(file) {
        const { originFileObj } = file[0];
        this.setState({ thumbnailFile: originFileObj });
    }

    handleThumbnailReset() {
        this.setState({ thumbnailFile: null });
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

    handleFormSubmit(thumbnail) {
        const { form } = this.formRef.props;
        form.validateFields(async (err, value) => {
            if (!err) {
                this.setState({ isSubmitting: true });

                if (this.state.attach.length === 0) {
                    this.setState({ isSubmitting: false });
                    return notification.warning({
                        message: 'At least one file must be selected',
                    });
                }

                const { id, company_id } = this.props.current_user.data;
                const { title, description, privacy_level } = value;
                const { name, originFileObj, size } = this.state.attach[0];

                const formData = {
                    company_id,
                    description,
                    name,
                    privacy_level,
                    size,
                    thumbnail_file: thumbnail,
                    title,
                    blob: await getBase64Async(originFileObj),
                    type: this.state.selectedResourceType,
                    updator_id: id,
                };
                let request;
                if (value.privacy_level === this.props.privacy_level.group) {
                    if (this.props.resource_group.data.length > 0) {
                        request = await axios.post('/api/resource', formData, authorizeRequest());
                        const { is_success, id } = request.data;
                        if (is_success) {
                            await axios.post(
                                '/api/resource_group_info',
                                {
                                    resource_id: id,
                                    groups: this.props.resource_group.data,
                                },
                                authorizeRequest(),
                            );
                            // this.tableRef.current.onQueryChange();
                            this.props.resetResourceData();
                            this.handleRowSelect(null);
                            this.handleResourceModalClose();
                            notification.success({ message: 'Resource has been added' });
                        } else {
                            notification.error({ message: 'Resource could not be added' });
                            this.handleResourceModalClose();
                        }
                    } else {
                        this.setState({ isSubmitting: false });
                        return notification.warning({
                            message: 'You must select at least one group for this resource',
                        });
                    }
                } else {
                    request = await axios.post('/api/resource', formData, authorizeRequest());
                    const { is_success } = request.data;
                    if (is_success) {
                        // this.tableRef.current.onQueryChange();
                        this.props.resetResourceData();
                        this.handleRowSelect(null);
                        this.handleResourceModalClose();
                        notification.success({ message: 'Resource has been added' });
                    } else {
                        notification.error({ message: 'Resource could not be added' });
                        this.handleResourceModalClose();
                    }
                }
                this.setState({ attach: [], isSubmitting: false });
            }
        });
    }

    handleRowStyle(rowData) {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === this.state.selectedRow ? '#e6f7ff' : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === this.state.selectedRow
                    ? '0.3em solid #1890ff'
                    : 'none',
        };
    }

    async handleRowClick(_e, dataId) {
        if (this.state.selectedRow === dataId) {
            return;
        }
        await this.props.fetchResourceData(dataId);
        // await this.props.fetchResourceData(data.id, data.privacy_level);
        this.handleRowSelect(dataId);
    }

    handleDoubleClick(id, type) {
        this.props.history.push(`/resource/view/id=${id}&type=${type}`);
    }

    handlePageChange(e, newPage) {
        this.setState({ page: newPage });
    }

    handleRowsPerPageChange(value) {
        this.setState({ pageSize: value, page: 0 });
    }

    handleImageError(e) {
        e.target.onerror = null;
        e.target.src = '/icon/image.png';
        e.target.className = styles.IconImage;
    }

    async handleTableDataFetch({
        keyword = null,
        limit = this.state.data ? this.state.data.totalCount : this.state.rowsPerPage,
    } = {}) {
        // if (this.tableRef.current.state.data.length - 1 === 0) {
        //     if (query.page !== 0) {
        //         query.page = query.page - 1;
        //     }
        // }

        const request = await this.props.fetchResourceList({
            type: this.state.selectedResourceType,
            keyword,
            page: 0,
            limit,
        });
        console.log('data ', request);
        this.setState({
            data: {
                data: request.resources,
                page: parseInt(request.page),
                limit: parseInt(request.limit),
                totalCount: parseInt(request.total_count),
            },
        });
        // return {
        //     data: request.resources,
        //     page: parseInt(request.page),
        //     limit: parseInt(request.limit),
        //     totalCount: parseInt(request.total_count),
        // };
    }

    getTableOptions() {
        return {
            actionsColumnIndex: -1,
            debounceInterval: 500,
            draggable: false,
            emptyRowsWhenPaging: false,
            headerStyle:
                this.state.viewMode === 'unordered-list'
                    ? tableStyles.header
                    : tableStyles.hiddenHeader,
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
                emptyDataSourceMessage: this.props.resources.length === 0 && (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
            },
            toolbar: {
                searchPlaceholder: `Search ${this.state.selectedResourceType}`,
            },
            header: { actions: '' },
        };
    }

    getTableComponents() {
        return {
            OverlayLoading: props => <Loader {...props} delay={500} height="100%" />,
            Row: props => (
                <MTableBodyRow
                    {...props}
                    onDoubleClick={() =>
                        this.handleDoubleClick(
                            props.data.id,
                            props.data.type,
                            props.data.privacy_level,
                        )
                    }
                />
            ),
            Body: props => {
                if (this.state.viewMode === 'unordered-list') {
                    return <MTableBody {...props} />;
                }
                if (this.props.resources.data.length === 0) {
                    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
                }
                return this.props.resources.data.map(data => (
                    <ResourceCard
                        key={data.id}
                        data={data}
                        selectedRow={this.state.selectedRow}
                        onRowClick={this.handleRowClick}
                        onDoubleClick={this.handleDoubleClick}
                    />
                ));
            },
            Toolbar: props => (
                <div className={styles.Toolbar}>
                    <MTableToolbar {...props} />
                    <div className={styles.SubButton}>
                        <Tooltip
                            title={
                                this.state.viewMode === 'unordered-list' ? 'Card View' : 'List View'
                            }
                        >
                            <Button
                                shape="circle"
                                size="large"
                                icon={
                                    this.state.viewMode === 'unordered-list'
                                        ? 'table'
                                        : 'unordered-list'
                                }
                                onClick={this.handleViewModeClick}
                            />
                        </Tooltip>
                        <Tooltip title="Add Resource">
                            <IconButton
                                disabled={
                                    this.props.buttons.find(({ feature_id }) => feature_id === 2001)
                                        ? false
                                        : true
                                }
                                onClick={this.handleResourceModalOpen}
                            >
                                <AddIcon className={styles.AddIcon} />
                            </IconButton>
                        </Tooltip>
                    </div>
                </div>
            ),
        };
    }

    resourceFormRef = formRef => (this.formRef = formRef);

    onKeyPress(keyword) {
        this.setState({ page: 0 });
        this.handleTableDataFetch({ keyword, limit: this.state.rowsPerPage });
    }

    handleCancel() {
        this.handleTableDataFetch({ limit: this.state.rowsPerPage });
    }

    renderActions() {
        return [
            rowData => {
                if (rowData.tableData.id === this.state.selectedRow) {
                    return {
                        icon: () => <MenuIcon />,
                        iconProps: { color: 'action' },
                    };
                }
            },
        ];
    }

    render() {
        return (
            <Stack
                direction="column"
                justifyContent="flex-start"
                alignItems="flex-start"
                style={TableStack}
                spacing={0}
            >
                <Tabs
                    activeKey={this.state.selectedResourceType}
                    animated={false}
                    type="card"
                    onChange={this.handleTabChange}
                >
                    {TABPANE.map(({ tab, key }) => (
                        <TabPane tab={tab} key={key} />
                    ))}
                </Tabs>
                <div className={styles.Container}>
                    <div className={styles.TableToolbar}>
                        <SearchBox onKeyPress={this.onKeyPress} onCancel={this.handleCancel} />
                        <div className={styles.SubButton}>
                            <Tooltip
                                title={
                                    this.state.viewMode === 'unordered-list'
                                        ? 'Card View'
                                        : 'List View'
                                }
                            >
                                <Button
                                    shape="circle"
                                    size="large"
                                    icon={
                                        this.state.viewMode === 'unordered-list'
                                            ? 'table'
                                            : 'unordered-list'
                                    }
                                    onClick={this.handleViewModeClick}
                                />
                            </Tooltip>
                            <Tooltip title="Add Resource">
                                <IconButton
                                    disabled={
                                        this.props.buttons.find(
                                            ({ feature_id }) => feature_id === 2001,
                                        )
                                            ? false
                                            : true
                                    }
                                    onClick={this.handleResourceModalOpen}
                                >
                                    <AddIcon className={styles.AddIcon} />
                                </IconButton>
                            </Tooltip>
                        </div>
                    </div>
                    {this.state.data && (
                        <Table
                            tableData={this.state.data}
                            columnList={COLUMNS}
                            actions={true}
                            onPageChange={this.handlePageChange}
                            onRowsPerPageChange={this.handleRowsPerPageChange}
                            onRowClick={this.handleRowClick}
                            selectedRow={this.state.selectedRow}
                            page={this.state.page}
                            rowsPerPage={this.state.rowsPerPage}
                        />
                    )}
                    {/* <MaterialTable
                        actions={this.renderActions()}
                        columns={COLUMNS}
                        components={this.getTableComponents()}
                        data={this.handleTableDataFetch}
                        localization={this.getTableLocalization()}
                        options={this.getTableOptions()}
                        onChangePage={this.handlePageChange}
                        onChangeRowsPerPage={this.handleRowsPerPageChange}
                        onRowClick={this.handleRowClick}
                        style={tableStyles.table}
                        tableRef={this.tableRef}
                    /> */}
                </div>
                {this.state.isAddResourceModalVisible && (
                    <AddResourceModal
                        attach={this.state.attach}
                        isSubmitting={this.state.isSubmitting}
                        isVisible={this.state.isAddResourceModalVisible}
                        onAttachChange={this.handleAttachChange}
                        onAttachReset={this.handleAttachReset}
                        onFormSubmit={this.handleFormSubmit}
                        onResourceModalOpen={this.handleResourceModalOpen}
                        onResourceModalClose={this.handleResourceModalClose}
                        onThumbnailChange={this.handleThumbnailChange}
                        onThumbnailReset={this.handleThumbnailReset}
                        resourceType={this.state.selectedResourceType}
                        wrappedComponentRef={this.resourceFormRef}
                    />
                )}
            </Stack>
        );
    }
}

const mapStateToProps = ({ current_user, resource, resources, resource_group, privacy_level }) => {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
        resource,
        resources,
        resource_group,
        privacy_level,
    };
};

export default withRouter(
    connect(mapStateToProps, {
        fetchResourceData,
        fetchResourceList,
        resetResourceData,
        resetResourceList,
    })(ResourceTable),
);
