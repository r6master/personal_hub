import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Select } from 'antd';
import Loader from '../Loader';
import { fetchGuideData, fetchGuideList, resetGuideData, resetGuideList } from '../../actions';

import styles from './Style/Guide.module.css';
import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import BaseFrame from '../Common/SelectBox/BaseFrame';

const { Option } = Select;

const columns = [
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
        id: 'download_count',
        label: 'DOWNLOADS',
        maxWidth: 150,
        minWidth: 150,
        align: 'center',
    },
    {
        id: 'version',
        label: 'VERSION',
        maxWidth: 150,
        minWidth: 150,
        align: 'center',
    },
    {
        id: 'privacy_level',
        label: 'PRIVACY LEVEL',
        maxWidth: 200,
        minWidth: 200,
        align: 'center',
    },
];

class GuideTablee extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedRow: null,
            selectedGuideType: null,
            selectedPrivacyLevel: null,
            viewMode: 'unordered-list',
            data: null,
            page: 0,
            rowsPerPage: 10,
            privacyLevel: this.PRIVACY_LEVEL[0].type,
            guideType: this.GUIDE_TYPE[0].type,
        };
        this.onRowSelect = this.onRowSelect.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleDoubleClick = this.handleDoubleClick.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
        // this.handleGuideTypeSelect = this.handleGuideTypeSelect.bind(this);
        // this.handlePrivacyLevelSelect = this.handlePrivacyLevelSelect.bind(this);
        this.handleViewModeClick = this.handleViewModeClick.bind(this);
        this.handlePageChange = this.handlePageChange.bind(this);
        this.handleRowsPerPageChange = this.handleRowsPerPageChange.bind(this);
        this.onKeyPress = this.onKeyPress.bind(this);
        this.handleCancel = this.handleCancel.bind(this);
        this.handlePrivacyLevel = this.handlePrivacyLevel.bind(this);
        this.handleGuideType = this.handleGuideType.bind(this);
    }

    // 임시 변수
    PRIVACY_LEVEL = [
        { type: 'null', name: 'All' },
        { type: 'PUBLIC', name: 'PUBLIC' },
        { type: 'COMPANY', name: 'COMPANY' },
        { type: 'GROUP', name: 'GROUP' },
        { type: 'PRIVATE', name: 'PRIVATE' },
    ];

    GUIDE_TYPE = [
        { type: 'null', name: 'All' },
        { type: 'procedure', name: 'PROCEDURE' },
        { type: 'checklist', name: 'CHECKLIST' },
    ];

    columnStyle = { whiteSpace: 'nowrap', overflow: 'hidden' };

    tableStyles = {
        header: { backgroundColor: '#1890ff', color: '#ffffff' },
        table: { marginBottom: '1em', boxShadow: 'none' },
        hiddenHeader: { display: 'none ' },
    };

    componentDidMount() {
        this.handleTableDataFetch();
    }

    componentDidUpdate(prevProps, prevState) {
        if (prevProps.guides.length !== this.props.guides.length) {
            this.onRowSelect(null);
        }

        if (prevState.page !== this.state.page) {
            this.handleTableDataFetch();
        }

        // 테이블에 가이드 삭제시 가이드 리스트 재요청
        if (!prevProps.guides.is_deleted && this.props.guides.is_deleted) {
            this.handleTableDataFetch();
        }
    }

    componentWillUnmount() {
        this.props.resetGuideList();
    }

    onRowSelect(index) {
        this.setState({ selectedRow: index });
    }

    handleRowClick(_e, dataId) {
        if (this.state.selectedRow === dataId) {
            return;
        }
        this.onRowSelect(dataId);
        this.props.fetchGuideData(dataId);
    }

    handleDoubleClick(id) {
        return this.props.history.push(`/guide/view/${id}`);
    }

    handlePageChange(e, newPage) {
        this.setState({ page: newPage });
    }

    handleRowsPerPageChange(event) {
        this.setState({ rowsPerPage: parseInt(event.target.value, 10), page: 0 });
        this.handleTableDataFetch();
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
    async handleTableDataFetch({
        type = this.state.guideType,
        privacy_level = this.state.privacyLevel,
        keyword = null,
        limit = this.state.data ? this.state.data.totalCount : this.state.rowsPerPage,
    } = {}) {
        const request = await this.props.fetchGuideList({
            // type: this.state.filterOptions.guideType,
            // privacy_level: this.state.filterOptions.privacyLevel,
            type,
            privacy_level,
            keyword,
            page: 0,
            limit,
        });
        this.props.resetGuideData();
        this.setState({ selectedRow: null });

        this.setState({
            data: {
                data: request.guides,
                page: parseInt(request.page),
                limit: parseInt(request.limit),
                totalCount: parseInt(request.total_count),
            },
        });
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

    onKeyPress(keyword) {
        this.setState({ page: 0 });
        this.handleTableDataFetch({ keyword, limit: this.state.rowsPerPage });
    }

    handleCancel() {
        this.handleTableDataFetch({ limit: this.state.rowsPerPage });
    }

    handlePrivacyLevel(optionType, value) {
        this.setState({
            [optionType]: value,
        });

        this.handleTableDataFetch({ privacy_level: value, limit: this.state.rowsPerPage });
    }

    handleGuideType(optionType, value) {
        this.setState({
            [optionType]: value,
        });

        this.handleTableDataFetch({ type: value, limit: this.state.rowsPerPage });
    }

    render() {
        console.count('count');
        return (
            <React.Fragment>
                <div className={styles.TableToolBar}>
                    <SearchBox onKeyPress={this.onKeyPress} onCancel={this.handleCancel} />
                    <div className={styles.SelectBoxes}>
                        <BaseFrame
                            title="ALL"
                            width="130px"
                            item={this.PRIVACY_LEVEL}
                            optionType={'privacyLevel'}
                            onClick={this.handlePrivacyLevel}
                            activateOption={this.state.privacyLevel}
                        />
                        <BaseFrame
                            title="ALL"
                            width="130px"
                            item={this.GUIDE_TYPE}
                            optionType={'guideType'}
                            onClick={this.handleGuideType}
                            activateOption={this.state.guideType}
                        />
                    </div>
                </div>
                {this.state.data && (
                    <Table
                        columnList={columns}
                        tableData={this.state.data}
                        onRowClick={this.handleRowClick}
                        onDoubleClick={this.handleDoubleClick}
                        onPageChange={this.handlePageChange}
                        onRowsPerPageChange={this.handleRowsPerPageChange}
                        selectedRow={this.state.selectedRow}
                        page={this.state.page}
                        rowsPerPage={this.state.rowsPerPage}
                    />
                )}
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
    })(GuideTablee),
);
// import React, { Component } from 'react';
// import { connect } from 'react-redux';
// import { withRouter } from 'react-router-dom';
// import { Select } from 'antd';
// import Loader from '../Loader';
// import { fetchGuideData, fetchGuideList, resetGuideData, resetGuideList } from '../../actions';

// import styles from './Style/Guide.module.css';
// import Table from '../Common/Table/Table';
// import SearchBox from '../Common/ETC/SearchBox';
// import BaseFrame from '../Common/SelectBox/BaseFrame';

// const { Option } = Select;

// const columns = [
//     {
//         id: 'title',
//         label: 'TITLE',
//         minWidth: 300,
//         maxWidth: 300,
//         width: '15%',
//         align: 'left',
//     },
//     {
//         id: 'description',
//         label: 'DESCRIPTION',
//         minWidth: 150,
//         maxWidth: 150,
//         width: '15%',
//         align: 'center',
//     },
//     {
//         id: 'creator',
//         label: 'CREATOR',
//         maxWidth: 120,
//         minWidth: 120,
//         align: 'center',
//     },
//     {
//         id: 'download_count',
//         label: 'DOWNLOADS',
//         maxWidth: 150,
//         minWidth: 150,
//         align: 'center',
//     },
//     {
//         id: 'version',
//         label: 'VERSION',
//         maxWidth: 150,
//         minWidth: 150,
//         align: 'center',
//     },
//     {
//         id: 'privacy_level',
//         label: 'PRIVACY LEVEL',
//         maxWidth: 200,
//         minWidth: 200,
//         align: 'center',
//     },
// ];

// class GuideTable extends Component {
//     constructor(props) {
//         super(props);
//         this.state = {
//             selectedRow: null,
//             selectedGuideType: null,
//             selectedPrivacyLevel: null,
//             viewMode: 'unordered-list',
//             data: null,
//             page: 0,
//             rowsPerPage: 10,
//             privacyLevel: this.PRIVACY_LEVEL[0].type,
//             guideType: this.GUIDE_TYPE[0].type,
//         };
//         this.onRowSelect = this.onRowSelect.bind(this);
//         this.handleRowClick = this.handleRowClick.bind(this);
//         this.handleDoubleClick = this.handleDoubleClick.bind(this);
//         this.handleRowStyle = this.handleRowStyle.bind(this);
//         this.handleTableDataFetch = this.handleTableDataFetch.bind(this);
//         // this.handleGuideTypeSelect = this.handleGuideTypeSelect.bind(this);
//         // this.handlePrivacyLevelSelect = this.handlePrivacyLevelSelect.bind(this);
//         this.handleViewModeClick = this.handleViewModeClick.bind(this);
//         this.handlePageChange = this.handlePageChange.bind(this);
//         this.handleRowsPerPageChange = this.handleRowsPerPageChange.bind(this);
//         this.onKeyPress = this.onKeyPress.bind(this);
//         this.handleCancel = this.handleCancel.bind(this);
//         this.handlePrivacyLevel = this.handlePrivacyLevel.bind(this);
//         this.handleGuideType = this.handleGuideType.bind(this);
//     }

//     // 임시 변수
//     PRIVACY_LEVEL = [
//         { type: 'null', name: 'All' },
//         { type: '1f2e980f-c997-47f8-b018-435ab980e5d8', name: 'PUBLIC' },
//         { type: 'b51529fa-4f5c-4e3f-96a7-347c3bdff769', name: 'COMPANY' },
//         { type: '224f542f-5389-4417-be6d-75c5b09e0ff5', name: 'GROUP' },
//         { type: 'dfd897b5-2b88-4a49-8086-cf7d3a01cab6', name: 'PRIVATE' },
//     ];

//     GUIDE_TYPE = [
//         { type: 'null', name: 'All' },
//         { type: 'procedure', name: 'PROCEDURE' },
//         { type: 'checklist', name: 'CHECKLIST' },
//     ];

//     columnStyle = { whiteSpace: 'nowrap', overflow: 'hidden' };

//     tableStyles = {
//         header: { backgroundColor: '#1890ff', color: '#ffffff' },
//         table: { marginBottom: '1em', boxShadow: 'none' },
//         hiddenHeader: { display: 'none ' },
//     };

//     componentDidMount() {
//         this.handleTableDataFetch();
//     }

//     componentDidUpdate(prevProps, prevState) {
//         if (prevProps.guides.length !== this.props.guides.length) {
//             this.onRowSelect(null);
//         }

//         if (prevState.page !== this.state.page) {
//             this.handleTableDataFetch();
//         }

//         // 테이블에 가이드 삭제시 가이드 리스트 재요청
//         if (!prevProps.guides.is_deleted && this.props.guides.is_deleted) {
//             this.handleTableDataFetch();
//         }
//     }

//     componentWillUnmount() {
//         this.props.resetGuideList();
//     }

//     onRowSelect(index) {
//         this.setState({ selectedRow: index });
//     }

//     handleRowClick(_e, dataId) {
//         if (this.state.selectedRow === dataId) {
//             return;
//         }
//         this.onRowSelect(dataId);
//         this.props.fetchGuideData(dataId);
//     }

//     handleDoubleClick(id) {
//         return this.props.history.push(`/guide/view/${id}`);
//     }

//     handlePageChange(e, newPage) {
//         this.setState({ page: newPage });
//     }

//     handleRowsPerPageChange(event) {
//         this.setState({ rowsPerPage: parseInt(event.target.value, 10), page: 0 });
//         this.handleTableDataFetch();
//     }

//     handleRowStyle(rowData) {
//         return {
//             backgroundColor:
//                 rowData && rowData.tableData.id === this.state.selectedRow ? '#e6f7ff' : '#ffffff',
//             borderLeft:
//                 rowData && rowData.tableData.id === this.state.selectedRow
//                     ? '0.3em solid #1890ff'
//                     : 'none',
//         };
//     }

//     // 가이드 리스트 요청
//     async handleTableDataFetch({
//         type = this.state.guideType,
//         privacy_level = this.state.privacyLevel,
//         keyword = null,
//         limit = this.state.data ? this.state.data.totalCount : this.state.rowsPerPage,
//     } = {}) {
//         const request = await this.props.fetchGuideList({
//             // type: this.state.filterOptions.guideType,
//             // privacy_level: this.state.filterOptions.privacyLevel,
//             type,
//             privacy_level,
//             keyword,
//             page: 0,
//             limit,
//         });
//         this.props.resetGuideData();
//         this.setState({ selectedRow: null });

//         this.setState({
//             data: {
//                 data: request.guides,
//                 page: parseInt(request.page),
//                 limit: parseInt(request.limit),
//                 totalCount: parseInt(request.total_count),
//             },
//         });
//     }

//     handleViewModeClick() {
//         this.setState(prevState => {
//             if (prevState.viewMode === 'unordered-list') {
//                 return {
//                     viewMode: 'table',
//                 };
//             } else {
//                 return {
//                     viewMode: 'unordered-list',
//                 };
//             }
//         });
//     }

//     // getTableComponents() {
//     //     return {
//     //         OverlayLoading: props => <Loader {...props} delay={500} height="100%" />,
//     //         Row: props => (
//     //             <MTableBodyRow
//     //                 {...props}
//     //                 onDoubleClick={() => this.handleDoubleClick(props.data.id)}
//     //             />
//     //         ),
//     //         Body: props => {
//     //             if (this.state.viewMode === 'unordered-list') {
//     //                 return <MTableBody {...props} />;
//     //             } else {
//     //                 if (this.props.guides.data.length === 0) {
//     //                     return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
//     //                 }

//     //                 return this.props.guides.data.map(data => {
//     //                     const { id, title, description, thumbnail_url } = data;
//     //                     return (
//     //                         <Col
//     //                             xs={24}
//     //                             sm={12}
//     //                             md={12}
//     //                             lg={8}
//     //                             xl={6}
//     //                             key={id}
//     //                             className={styles.Column}
//     //                         >
//     //                             <Card
//     //                                 hoverable
//     //                                 className={
//     //                                     this.state.selectedRow === data.tableData?.id
//     //                                         ? styles.SelectedCard
//     //                                         : ''
//     //                                 }
//     //                                 onClick={e => this.handleRowClick(e, data)}
//     //                                 onDoubleClick={() => this.handleDoubleClick(id)}
//     //                                 cover={
//     //                                     <img
//     //                                         alt="thumbnail"
//     //                                         src={
//     //                                             thumbnail_url
//     //                                                 ? `/${thumbnail_url}`
//     //                                                 : '/icon/model.png'
//     //                                         }
//     //                                         className={
//     //                                             thumbnail_url ? styles.Image : styles.IconImage
//     //                                         }
//     //                                     />
//     //                                 }
//     //                             >
//     //                                 <Card.Meta title={title} description={description || 'N/A'} />
//     //                             </Card>
//     //                         </Col>
//     //                     );
//     //                 });
//     //             }
//     //         },
//     //         Toolbar: props => (
//     //             <div className={styles.Toolbar}>
//     //                 <MTableToolbar {...props} />
//     //                 <div>
//     //                     <Select
//     //                         showArrow
//     //                         className={styles.SelectInput}
//     //                         defaultValue="ALL"
//     //                         value={this.state.selectedGuideType}
//     //                         onSelect={this.handleGuideTypeSelect}
//     //                     >
//     //                         <Option value={null}>ALL</Option>
//     //                         <Option value="PROCEDURE">PROCEDURE</Option>
//     //                         <Option value="CHECKLIST">CHECKLIST</Option>
//     //                     </Select>
//     //                     <Select
//     //                         showArrow
//     //                         className={styles.SelectInput}
//     //                         defaultValue="ALL"
//     //                         value={this.state.selectedPrivacyLevel}
//     //                         onSelect={this.handlePrivacyLevelSelect}
//     //                     >
//     //                         <Option value={null}>ALL</Option>
//     //                         <Option value={this.props.privacy_level.public}>PUBLIC</Option>
//     //                         <Option value={this.props.privacy_level.company}>COMPANY</Option>
//     //                         <Option value={this.props.privacy_level.group}>GROUP</Option>
//     //                         <Option value={this.props.privacy_level.private}>PRIVATE</Option>
//     //                     </Select>
//     //                     <Tooltip
//     //                         title={
//     //                             this.state.viewMode === 'unordered-list' ? 'Card View' : 'List View'
//     //                         }
//     //                     >
//     //                         <Button
//     //                             className={styles.ViewModeBtn}
//     //                             shape="circle"
//     //                             size="large"
//     //                             icon={
//     //                                 this.state.viewMode === 'unordered-list'
//     //                                     ? 'table'
//     //                                     : 'unordered-list'
//     //                             }
//     //                             onClick={this.handleViewModeClick}
//     //                         />
//     //                     </Tooltip>
//     //                 </div>
//     //             </div>
//     //         ),
//     //     };
//     // }

//     onKeyPress(keyword) {
//         this.setState({ page: 0 });
//         this.handleTableDataFetch({ keyword, limit: this.state.rowsPerPage });
//     }

//     handleCancel() {
//         this.handleTableDataFetch({ limit: this.state.rowsPerPage });
//     }

//     handlePrivacyLevel(optionType, value) {
//         this.setState({
//             [optionType]: value,
//         });

//         this.handleTableDataFetch({ privacy_level: value, limit: this.state.rowsPerPage });
//     }

//     handleGuideType(optionType, value) {
//         this.setState({
//             [optionType]: value,
//         });

//         this.handleTableDataFetch({ type: value, limit: this.state.rowsPerPage });
//     }

//     render() {
//         console.count('count');
//         return (
//             <React.Fragment>
//                 <div className={styles.TableToolBar}>
//                     <SearchBox onKeyPress={this.onKeyPress} onCancel={this.handleCancel} />
//                     <div className={styles.SelectBoxes}>
//                         <BaseFrame
//                             title="ALL"
//                             width="130px"
//                             item={this.PRIVACY_LEVEL}
//                             optionType={'privacyLevel'}
//                             onClick={this.handlePrivacyLevel}
//                             activateOption={this.state.privacyLevel}
//                         />
//                         <BaseFrame
//                             title="ALL"
//                             width="130px"
//                             item={this.GUIDE_TYPE}
//                             optionType={'guideType'}
//                             onClick={this.handleGuideType}
//                             activateOption={this.state.guideType}
//                         />
//                     </div>
//                 </div>
//                 {this.state.data && (
//                     <Table
//                         columnList={columns}
//                         tableData={this.state.data}
//                         onRowClick={this.handleRowClick}
//                         onDoubleClick={this.handleDoubleClick}
//                         onPageChange={this.handlePageChange}
//                         onRowsPerPageChange={this.handleRowsPerPageChange}
//                         selectedRow={this.state.selectedRow}
//                         page={this.state.page}
//                         rowsPerPage={this.state.rowsPerPage}
//                     />
//                 )}
//             </React.Fragment>
//         );
//     }
// }

// function mapStateToProps({ guides, privacy_level }) {
//     return {
//         guides,
//         privacy_level,
//     };
// }

// export default withRouter(
//     connect(mapStateToProps, {
//         fetchGuideData,
//         fetchGuideList,
//         resetGuideData,
//         resetGuideList,
//     })(GuideTable),
// );
