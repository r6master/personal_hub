import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MaterialTable, { MTableBody, MTableBodyRow, MTableToolbar } from 'material-table';
import { Tooltip } from '@material-ui/core';
import { Select } from 'antd';
// import { Avatar, Button, Empty, Select } from 'antd';
import Loader from '../Loader';
import { fetchGuideData, fetchGuideList, resetGuideData, resetGuideList } from '../../actions';
import numberFormatter from '../../utils/numberFormatter';
import ARCCard from './ARCCard';
import MenuIcon from './MenuIcon';
import styles from './ARCList.module.css';
import * as Type from './type';

import Table from '../Common/Table/Table';
import { Avatar } from '@mui/material';
import { IconButton } from '@mui/material';
import { FormatListBulleted, TableView } from '@mui/icons-material';
import SelectFrame from '../Common/SelectBox/BaseFrame';

const { Option } = Select;
const PRIVACY_LEVEL = [
    { type: 'null', name: 'ALL' },
    { type: '1f2e980f-c997-47f8-b018-435ab980e5d8', name: 'PUBLIC' },
    { type: 'b51529fa-4f5c-4e3f-96a7-347c3bdff769', name: 'COMPANY' },
    { type: '224f542f-5389-4417-be6d-75c5b09e0ff5', name: 'GROUP' },
    { type: 'dfd897b5-2b88-4a49-8086-cf7d3a01cab6', name: 'PRIVATE' },
];
class ARCTable extends Component {
    constructor(props) {
        super(props);

        this.state = {
            selectedRow: null,
            selectedPrivacyLevel: null,
            viewMode: 'unordered-list',
            privacyLevel: PRIVACY_LEVEL[0].type,
            titles: ['TITLE', 'DESCRIPTION', 'CREATOR', 'DOWNLOADS', 'LIKES', 'COMMENTS'],
        };
        this.handleRowSelect = this.handleRowSelect.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleDoubleClick = this.handleDoubleClick.bind(this);
        this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
        this.handleSelect = this.handleSelect.bind(this);
        this.handleViewModeClick = this.handleViewModeClick.bind(this);
        this.handlePrivacyLevel = this.handlePrivacyLevel.bind(this);
        this.tableRef = React.createRef();
    }

    // PRIVACY_LEVEL = [
    //     { type: 'null', name: 'ALL' },
    //     { type: this.props.privacy_level.public, name: 'PUBLIC' },
    //     { type: this.props.privacy_level.company, name: 'COMPANY' },
    //     { type: this.props.privacy_level.group, name: 'GROUP' },
    //     { type: this.props.privacy_level.private, name: 'PRIVATE' },
    // ];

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

    async handleRowClick(_e, data) {
        if (this.state.selectedRow === data.tableData.id) {
            return;
        }
        await this.props.fetchGuideData(data.id);
        this.handleRowSelect(data.tableData.id);
    }

    handleDoubleClick(id) {
        this.props.history.push(`/3da/view/${id}`);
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
        console.log(request);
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

    handlePrivacyLevel = (optionType, value) => {
        this.setState({
            [optionType]: value,
        });
    };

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

    // getTableLocalization() {
    //     return {
    //         body: {
    //             emptyDataSourceMessage: !this.props.guides.is_fetching &&
    //                 this.props.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />,
    //         },
    //         header: { actions: '' },
    //     };
    // }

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
                // if (this.props.guides.data.length === 0) {
                //     return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
                // }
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
                    <div className="">
                        {/* <Select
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
                        </Select> */}
                        <SelectFrame
                            title="ALL"
                            width="160px"
                            height="2.25rem"
                            item={PRIVACY_LEVEL}
                            onClick={this.handlePrivacyLevel}
                            optionType="privacyLevel"
                            activateOption={this.state.privacyLevel}
                        />
                        <Tooltip
                            title={
                                this.state.viewMode === 'unordered-list' ? 'Card View' : 'List View'
                            }
                        >
                            <IconButton
                                className={styles.ViewModeBtn}
                                // shape="circle"
                                size="large"
                                icon={
                                    this.state.viewMode === 'unordered-list'
                                        ? 'table'
                                        : 'unordered-list'
                                }
                                onClick={this.handleViewModeClick}
                            >
                                {this.state.viewMode === 'unordered-list' ? (
                                    <TableView />
                                ) : (
                                    <FormatListBulleted />
                                )}
                            </IconButton>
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
                {/* <MaterialTable
                    actions={this.renderActions()}
                    // columns={createColumns(renderCreator)}
                    columns={columns}
                    // columns={Type.ARC_COLUMNS}
                    components={this.getTableComponents()}
                    data={this.handleTableDataFetch}
                    isLoading={this.props.guides.is_fetching}
                    localization={this.getTableLocalization()}
                    options={this.getTableOptions()}
                    onRowClick={this.handleRowClick}
                    style={tableStyles.table}
                    tableRef={this.tableRef}
                /> */}
                <Table
                    titles={this.state.titles}
                    data={this.handleTableDataFetch}
                    onRowClick={this.handleRowClick}
                    tableRef={this.tableRef}
                    components={this.getTableComponents()}
                    viewMode={this.state.viewMode}
                    selectedRow={this.state.selectedRow}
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
    })(ARCTable),
);
