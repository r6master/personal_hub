import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable, { MTableBody, MTableBodyRow, MTableToolbar } from 'material-table';
import { Tooltip } from '@material-ui/core';
import { Avatar, Button, Empty, Select } from 'antd';
import Loader from '../Common/ETC/Loader';
import {
    fetchGuideData,
    fetchGuideList,
    resetGuideData,
    resetGuideList,
    setUsers,
} from '../../actions';
import numberFormatter from '../../utils/numberFormatter';
import ARCCard from './ARCCard';
import MenuIcon from './MenuIcon';
import styles from './ARCList.module.css';
import { checkTokenExpire } from '../../utils/auth';
import axios from 'axios';

const columnStyle = { whiteSpace: 'nowrap', overflow: 'hidden' };
const columns = [
    {
        title: 'TITLE',
        field: 'title',
        cellStyle: {
            ...columnStyle,
            textOverflow: 'ellipsis',
            minWidth: 350,
            maxWidth: 350,
        },
    },
    {
        title: 'DESCRIPTION',
        field: 'description',
        cellStyle: {
            ...columnStyle,
            textOverflow: 'ellipsis',
            minWidth: 150,
            maxWidth: 150,
        },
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
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
    {
        title: 'DOWNLOADS',
        render: ({ download_count }) => <span>{numberFormatter(download_count, 1)}</span>,
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
    {
        title: 'LIKES',
        render: ({ like_count }) => <span>{numberFormatter(like_count, 1)}</span>,
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
    {
        title: 'COMMENTS',
        render: ({ comment_count }) => <span>{numberFormatter(comment_count, 1)}</span>,
        headerStyle: { textAlign: 'center' },
        cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
        searchable: false,
    },
];
const tableStyles = {
    header: { backgroundColor: '#1890ff', color: '#ffffff' },
    table: { marginBottom: '1em', boxShadow: 'none' },
    hiddenHeader: { display: 'none ' },
};

const { Option } = Select;

class ARCTable extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedRow: null,
            selectedPrivacyLevel: null,
            viewMode: 'unordered-list',
        };
        this.handleRowSelect = this.handleRowSelect.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleDoubleClick = this.handleDoubleClick.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
        this.handleSelect = this.handleSelect.bind(this);
        this.handleViewModeClick = this.handleViewModeClick.bind(this);
        this.fetchContentAccess = this.fetchContentAccess.bind(this);
        this.tableRef = React.createRef();
    }

    componentDidUpdate(prevProps, prevState) {
        if (prevState.selectedPrivacyLevel !== this.state.selectedPrivacyLevel) {
            this.props.resetGuideData();
            this.handleRowSelect(null);
        }
        if (prevProps.guides.length !== this.props.guides.length) {
            this.handleRowSelect(null);
        }
        if (!prevProps.guides.is_deleted && this.props.guides.is_deleted) {
            this.tableRef.current.onQueryChange();
        }
        if (prevProps.guide.data.is_liked !== this.props.guide.data.is_liked) {
            this.tableRef.current.onQueryChange();
        }
    }

    componentWillUnmount() {
        this.props.resetGuideList();
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.guide.is_fetching !== this.props.guide.is_fetching) {
            return false;
        } else {
            return true;
        }
    }

    handleRowSelect(index) {
        this.setState({ selectedRow: index });
    }

    async fetchContentAccess(contentType, contentID) {
        const request = await axios.get(
            `/api/contents_additional_access?type=${contentType}&content_id=${contentID}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            this.props.setUsers(result.users);
        }
    }

    async handleRowClick(_e, data) {
        if (this.state.selectedRow === data.tableData.id) {
            return;
        }
        await this.props.fetchGuideData(data.id);
        await this.fetchContentAccess(data.type, data.id);
        this.handleRowSelect(data.tableData.id);
    }

    handleDoubleClick(id) {
        this.props.history.push(`/3da/view/${id}`);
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

    async handleTableDataFetch(query) {
        if (this.tableRef.current.state.data.length - 1 === 0) {
            if (query.page !== 0) {
                query.page = query.page - 1;
            }
        }

        const request = await this.props.fetchGuideList({
            type: '3da',
            privacy_level: this.state.selectedPrivacyLevel,
            keyword: query.search,
            page: query.page,
            limit: query.pageSize,
        });

        return {
            data: request.guides,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        };
    }

    handleSelect(type) {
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
            actionsColumnIndex: -1,
            debounceInterval: 500,
            draggable: false,
            emptyRowsWhenPaging: false,
            headerStyle:
                this.state.viewMode === 'unordered-list'
                    ? tableStyles.header
                    : tableStyles.hiddenHeader,
            maxBodyHeight: '75vh',
            minBodyHeight: '75vh',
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

    getTableLocalization() {
        return {
            body: {
                emptyDataSourceMessage: !this.props.guides.is_fetching &&
                    this.props.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />,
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
                    onDoubleClick={() => this.handleDoubleClick(props.data.id)}
                />
            ),
            Body: props => {
                if (this.state.viewMode === 'unordered-list') {
                    return <MTableBody {...props} />;
                }
                if (this.props.guides.data.length === 0) {
                    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
                }
                return this.props.guides.data.map(data => (
                    <ARCCard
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
                    <div>
                        <Select
                            showArrow
                            className={styles.SelectInput}
                            defaultValue="ALL"
                            value={this.state.selectedPrivacyLevel}
                            onSelect={this.handleSelect}
                        >
                            <Option value={null}>ALL</Option>
                            <Option value={this.props.privacy_level.public}>PUBLIC</Option>
                            <Option value={this.props.privacy_level.company}>COMPANY</Option>
                            <Option value={this.props.privacy_level.group}>GROUP</Option>
                            <Option value={this.props.privacy_level.private}>PRIVATE</Option>
                        </Select>
                        <Tooltip
                            title={
                                this.state.viewMode === 'unordered-list' ? 'Card View' : 'List View'
                            }
                        >
                            <Button
                                className={styles.ViewModeBtn}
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
                    </div>
                </div>
            ),
        };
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
            <React.Fragment>
                <MaterialTable
                    actions={this.renderActions()}
                    columns={columns}
                    components={this.getTableComponents()}
                    data={this.handleTableDataFetch}
                    isLoading={this.props.guides.is_fetching}
                    localization={this.getTableLocalization()}
                    options={this.getTableOptions()}
                    onRowClick={this.handleRowClick}
                    style={tableStyles.table}
                    tableRef={this.tableRef}
                />
            </React.Fragment>
        );
    }
}

function mapStateToProps({ current_user, guide, guides, privacy_level }) {
    return {
        current_user,
        guide,
        guides,
        privacy_level,
    };
}

export default withRouter(
    connect(mapStateToProps, {
        fetchGuideData,
        fetchGuideList,
        resetGuideData,
        resetGuideList,
        setUsers,
        // fetchContentAccess,
    })(ARCTable),
);
