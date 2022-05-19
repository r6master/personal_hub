import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable, { MTableBody, MTableBodyRow, MTableToolbar } from 'material-table';
import { Tooltip } from '@material-ui/core';
import { Avatar, Button, Card, Col, Empty, Select } from 'antd';
import Loader from '../Loader';
import { fetchGuideData, fetchGuideList, resetGuideData, resetGuideList } from '../../actions';
import numberFormatter from '../../utils/numberFormatter';
import styles from './Style/Guide.module.css';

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

    columnStyle = { whiteSpace: 'nowrap', overflow: 'hidden' };
    columns = [
        {
            title: 'TITLE',
            field: 'title',
            cellStyle: {
                ...this.columnStyle,
                textOverflow: 'ellipsis',
                minWidth: 400,
                maxWidth: 400,
            },
        },
        {
            title: 'DESCRIPTION',
            field: 'description',
            cellStyle: {
                ...this.columnStyle,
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
            title: 'DOWNLOAD',
            render: ({ download_count }) => <span>{numberFormatter(download_count, 1)}</span>,
            headerStyle: { textAlign: 'center' },
            cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
            searchable: false,
        },
        {
            title: 'VERSION',
            render: ({ version }) => <span>{version || 'N/A'}</span>,
            headerStyle: { textAlign: 'center' },
            cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
            searchable: false,
        },
        {
            title: 'PRIVACY LEVEL',
            field: 'privacy_level',
            headerStyle: { ...this.columnStyle, textAlign: 'center' },
            cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
            searchable: false,
            render: ({ privacy_level }) => {
                if (privacy_level === this.props.privacy_level.public) {
                    return <span>PUBLIC</span>;
                } else if (privacy_level === this.props.privacy_level.company) {
                    return <span>COMPANY</span>;
                } else if (privacy_level === this.props.privacy_level.private) {
                    return <span>PRIVATE</span>;
                } else {
                    return <span>GROUP</span>;
                }
            },
        },
    ];
    tableStyles = {
        header: { backgroundColor: '#1890ff', color: '#ffffff' },
        table: { marginBottom: '1em', boxShadow: 'none' },
        hiddenHeader: { display: 'none ' },
    };

    componentDidUpdate(prevProps) {
        if (prevProps.guides.length !== this.props.guides.length) {
            this.onRowSelect(null);
        }

        // 테이블에 가이드 삭제시 가이드 리스트 재요청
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
        if (this.state.selectedRow === data.tableData.id) {
            return;
        }
        this.onRowSelect(data.tableData.id);
        this.props.fetchGuideData(data.id);
    }

    handleDoubleClick(id) {
        return this.props.history.push(`/guide/view/${id}`);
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

    // 가이드 리스트 요청
    async handleTableDataFetch(query) {
        if (this.tableRef.current.state.data.length - 1 === 0) {
            if (query.page !== 0) {
                query.page = query.page - 1;
            }
        }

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
            data: request.guides,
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
            actionsColumnIndex: -1,
            debounceInterval: 500,
            draggable: false,
            emptyRowsWhenPaging: false,
            headerStyle:
                this.state.viewMode === 'unordered-list'
                    ? this.tableStyles.header
                    : this.tableStyles.hiddenHeader,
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
                } else {
                    if (this.props.guides.data.length === 0) {
                        return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
                    }

                    return this.props.guides.data.map(data => {
                        const { id, title, description, thumbnail_url } = data;
                        return (
                            <Col
                                xs={24}
                                sm={12}
                                md={12}
                                lg={8}
                                xl={6}
                                key={id}
                                className={styles.Column}
                            >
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
                                            alt="thumbnail"
                                            src={
                                                thumbnail_url
                                                    ? `/${thumbnail_url}`
                                                    : '/icon/model.png'
                                            }
                                            className={
                                                thumbnail_url ? styles.Image : styles.IconImage
                                            }
                                        />
                                    }
                                >
                                    <Card.Meta title={title} description={description || 'N/A'} />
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
                            defaultValue="ALL"
                            value={this.state.selectedGuideType}
                            onSelect={this.handleGuideTypeSelect}
                        >
                            <Option value={null}>ALL</Option>
                            <Option value="PROCEDURE">PROCEDURE</Option>
                            <Option value="CHECKLIST">CHECKLIST</Option>
                        </Select>
                        <Select
                            showArrow
                            className={styles.SelectInput}
                            defaultValue="ALL"
                            value={this.state.selectedPrivacyLevel}
                            onSelect={this.handlePrivacyLevelSelect}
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

    render() {
        return (
            <React.Fragment>
                <MaterialTable
                    columns={this.columns}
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
                    style={this.tableStyles.table}
                    tableRef={this.tableRef}
                />
            </React.Fragment>
        );
    }
}

function mapStateToProps({ guides, privacy_level }) {
    return {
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
    })(GuideTable),
);
