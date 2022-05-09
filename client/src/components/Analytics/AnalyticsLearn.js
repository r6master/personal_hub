import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import Papa from 'papaparse';
import { authorizeRequest } from '../../utils/token';
import { getLocalTime } from '../../utils/getLocalTime';
import { Avatar, Button, Empty, Icon, Modal, Typography, Upload, notification } from 'antd';
import MaterialTable from 'material-table';
import { Menu, MenuItem, Tooltip } from '@material-ui/core';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import {
    addGuideAiLearn,
    fetchCompanyList,
    fetchAiLearnReports,
    resetAiLearnReports,
    removeGuideAiLearn,
} from '../../actions';
import styles from './Style/Analytics.module.css';

const { Text } = Typography;

// Table style & column
const tableStyle = { marginBottom: '1em', boxShadow: 'none' };
const columns = [
    {
        title: 'TITLE',
        field: 'title',
        headerStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            minWidth: 450,
            maxWidth: 450,
        },
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            minWidth: 450,
            maxWidth: 450,
        },
    },
    {
        title: 'DESCRIPTION',
        field: 'description',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            minWidth: 100,
            maxWidth: 100,
        },
        searchable: false,
    },
    {
        title: 'LEARN BY',
        render: ({ first_name, last_name, profile_url }) => {
            if (first_name && last_name) {
                if (profile_url) {
                    return (
                        <Tooltip title={`${first_name} ${last_name}`}>
                            <Avatar className={styles.Avatar} src={`/${profile_url}`} size={24} />
                        </Tooltip>
                    );
                } else {
                    return (
                        <Tooltip title={`${first_name} ${last_name}`}>
                            <Avatar className={styles.Avatar} size={24}>
                                {first_name[0].toUpperCase()}
                                {last_name[0].toUpperCase()}
                            </Avatar>
                        </Tooltip>
                    );
                }
            } else {
                return <span>None</span>;
            }
        },
        headerStyle: { textAlign: 'center', whiteSpace: 'nowrap' },
        cellStyle: { textAlign: 'center' },
        searchable: false,
    },
    {
        title: 'DATE',
        searchable: false,
        render: ({ time_learn }) => {
            if (time_learn) {
                const { fullDate } = getLocalTime(time_learn);
                return <span>{fullDate}</span>;
            } else {
                return <span>None</span>;
            }
        },
        headerStyle: { whiteSpace: 'nowrap' },
        cellStyle: { whiteSpace: 'nowrap' },
    },
];

class AnalyticsLearn extends Component {
    constructor(props) {
        super(props);
        this.state = {
            anchorEl: null,
            selectedGuideData: null,
            selectedRow: null,
            isUploadModalVisible: false,
            isResetDataModalVisible: false,
            isParsingCSV: false,
            isUploadingCSV: false,
            isResettingData: false,
            csvData: null,
            csvFileName: null,
        };
        this.handleSelect = this.handleSelect.bind(this);
        this.handleRowStyle = this.handleRowStyle.bind(this);
        this.handleUploadChange = this.handleUploadChange.bind(this);
        this.handleMenuOpen = this.handleMenuOpen.bind(this);
        this.handleMenuClose = this.handleMenuClose.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleLearnData = this.handleLearnData.bind(this);
        this.handleTemplateDownload = this.handleTemplateDownload.bind(this);
        this.handleResetLearnData = this.handleResetLearnData.bind(this);
        this.handleUploadModalClose = this.handleUploadModalClose.bind(this);
        this.handleUploadOk = this.handleUploadOk.bind(this);
        this.handleResetModalClose = this.handleResetModalClose.bind(this);
        this.handleResetOk = this.handleResetOk.bind(this);
        this.handleUploadCancel = this.handleUploadCancel.bind(this);
    }

    async componentDidMount() {
        const { company_id, is_system_admin } = this.props.current_user.data;
        if (is_system_admin) {
            const request = await this.props.fetchCompanyList();
            if (request.length > 0) {
                this.props.fetchAiLearnReports(request[0].id);
            }
        } else {
            this.props.fetchAiLearnReports(company_id);
        }
    }

    componentWillUnmount() {
        this.props.resetAiLearnReports();
    }

    handleSelect(id) {
        this.props.fetchAiLearnReports(id);
        this.setState({ selectedRow: null });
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

    handleMenuOpen(e, data) {
        this.setState({ anchorEl: e.currentTarget, selectedGuideData: data });
    }

    handleMenuClose() {
        this.setState({ anchorEl: null });
    }

    handleRowClick(_e, data) {
        if (this.state.selectedRow !== data.tableData.id) {
            this.setState({ selectedRow: data.tableData.id });
        }
    }

    handleUploadModalClose() {
        this.setState({
            isUploadModalVisible: false,
            csvData: null,
            csvFileName: null,
        });
    }

    async handleUploadOk() {
        this.setState({ isUploadingCSV: true });
        if (this.state.csvData.value.length < 10) {
            this.setState({ isUploadingCSV: false });
            return notification.error({
                message: 'Not enough data to learn',
                description:
                    'Please make sure there are at least 10 rows of data (excluding the header) in your csv file ',
            });
        }

        const formData = {
            guide_id: this.state.selectedGuideData.id,
            learn_by: this.props.current_user.data.id,
            data: this.state.csvData,
        };

        const request = await axios.post('/api/learn', formData, authorizeRequest());
        const { is_success, data, message } = request.data;
        if (is_success) {
            notification.success({
                message: 'AI data has been successfully sent',
            });
            this.props.addGuideAiLearn(data);
        } else {
            notification.error({
                message: message,
                description: 'There was an error while trying to send the AI data to the server',
            });
        }
        this.setState({ isUploadingCSV: false });
        this.handleUploadModalClose();
    }

    handleResetModalClose() {
        this.setState({ isResetDataModalVisible: false });
    }

    async handleResetOk() {
        this.setState({ isResettingData: true });
        const request = await axios.put(
            '/api/init',
            { guide_id: this.state.selectedGuideData.id },
            authorizeRequest(),
        );
        const { is_success, id } = request.data;
        if (is_success) {
            notification.success({
                message: 'Reset data request has been succssfully sent',
            });
            this.props.removeGuideAiLearn(id);
        } else {
            notification.error({
                message: 'Reset data request could not be sent',
                description:
                    'There was an error while trying to send the init data request to the server',
            });
        }
        this.setState({ isResettingData: false });
        this.handleResetModalClose();
    }

    handleLearnData() {
        this.setState({ isUploadModalVisible: true, selectedRow: null });
        this.handleMenuClose();
    }

    handleUploadChange({ fileList }) {
        const file = fileList.slice(-1);
        this.setState({ isParsingCSV: true });
        Papa.parse(file[0].originFileObj, {
            header: true,
            error: () =>
                notification.error({
                    message: 'CSV file could not be parsed',
                    description: 'There was an error while parsing the CSV file',
                }),
            complete: ({ data }) => {
                const csvData = {
                    feature: Object.keys(data[0]),
                    value: data.map(row =>
                        Object.values(row).map(value => {
                            if (value.toLowerCase() === 'true') return 1;
                            if (value.toLowerCase() === 'false') return 0;
                            return parseFloat(value);
                        }),
                    ),
                };
                this.setState({ csvData });
            },
        });
        this.setState({ isParsingCSV: false, csvFileName: file[0].name });
    }

    handleUploadCancel() {
        this.setState({ csvFileName: null, csvData: null });
    }

    async handleTemplateDownload() {
        const request = await axios.get(
            `/api/download_ai_template?guide_id=${this.state.selectedGuideData.id}`,
            authorizeRequest(),
        );
        // const { is_success, csv, message } = request.data;
        const { is_success, csv } = request.data;
        if (is_success) {
            const exportedFilenmae = `${this.state.selectedGuideData.id}.csv`;
            const blob = new Blob([csv], {
                type: 'text/csv;charset=utf-8;',
            });
            if (navigator.msSaveBlob) {
                navigator.msSaveBlob(blob, exportedFilenmae);
            } else {
                const link = document.createElement('a');
                if (link.download !== undefined) {
                    const url = URL.createObjectURL(blob);
                    link.setAttribute('href', url);
                    link.setAttribute('download', exportedFilenmae);
                    link.style.visibility = 'hidden';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
            }
        } else {
            notification.error({
                message: 'Cannot download template',
                description: 'This AI template is empty and cannot be downloaded',
            });
        }

        this.handleMenuClose();
    }

    handleResetLearnData() {
        this.setState({ isResetDataModalVisible: true });
        this.handleMenuClose();
    }

    renderActions() {
        return [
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
        ];
    }

    getTableOptions() {
        return {
            actionsColumnIndex: -1,
            draggable: false,
            debounceInterval: 500,
            emptyRowsWhenPaging: false,
            headerStyle: {
                backgroundColor: '#1890ff',
                color: '#ffffff',
                maxWidth: 120,
                minWidth: 120,
            },
            maxBodyHeight: '68vh',
            minBodyHeight: '68vh',
            pageSize: 10,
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
                emptyDataSourceMessage: !this.props.ai_learn_reports.is_fetching &&
                    this.props.ai_learn_reports.data.length === 0 && (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ),
            },
            header: { actions: '' },
        };
    }

    renderCSVFileName() {
        return (
            <div className={styles.CSVFileNameContainer}>
                <Typography>{this.state.csvFileName}</Typography>
                <Button
                    ghost
                    className={styles.DeleteBtn}
                    icon="close"
                    shape="circle"
                    type="danger"
                    size="small"
                    onClick={this.handleUploadCancel}
                />
            </div>
        );
    }

    renderLoader() {
        return <Loader delay={1000} height="100%" tip="" />;
    }

    renderContent() {
        return (
            <React.Fragment>
                <CompanyFilterDropdown
                    companyList={this.props.companies.data}
                    onSelect={this.handleSelect}
                />
                <MaterialTable
                    actions={this.renderActions()}
                    columns={columns}
                    data={this.props.ai_learn_reports.data}
                    isLoading={this.props.ai_learn_reports.is_fetching}
                    localization={this.getTableLocalization()}
                    options={this.getTableOptions()}
                    style={tableStyle}
                    onRowClick={this.handleRowClick}
                />
                <Menu
                    keepMounted
                    anchorEl={this.state.anchorEl}
                    open={Boolean(this.state.anchorEl)}
                    onClose={this.handleMenuClose}
                >
                    <MenuItem
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 5403)
                                ? false
                                : true
                        }
                        onClick={this.handleLearnData}
                    >
                        Learn data
                    </MenuItem>
                    <MenuItem
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 5402)
                                ? false
                                : true
                        }
                        onClick={this.handleTemplateDownload}
                    >
                        Download template
                    </MenuItem>
                    <MenuItem
                        className={styles.WarningText}
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 5404)
                                ? false
                                : true
                        }
                        onClick={this.handleResetLearnData}
                    >
                        Reset learn data
                    </MenuItem>
                </Menu>
                <Modal
                    destroyOnClose
                    title="Learn AI Data"
                    onCancel={this.handleUploadModalClose}
                    onOk={this.handleUploadOk}
                    visible={this.state.isUploadModalVisible}
                    okButtonProps={{
                        icon: 'check',
                        disabled: this.state.csvData ? false : true,
                        loading: this.state.isParsingCSV
                            ? true
                            : false || this.state.isUploadingCSV
                            ? true
                            : false,
                    }}
                    cancelButtonProps={{ icon: 'close' }}
                    okText="Ok"
                    cancelText="Close"
                >
                    <Upload
                        accept=".csv"
                        action="/api/learn"
                        beforeUpload={() => false}
                        className={this.props.className}
                        onChange={this.handleUploadChange}
                        onRemove={this.props.onRemove}
                        showUploadList={false}
                    >
                        <Button>
                            <Icon type="upload" /> Upload CSV
                        </Button>
                    </Upload>
                    {this.state.csvFileName && this.renderCSVFileName()}
                </Modal>
                <Modal
                    destroyOnClose
                    title="Reset AI Data"
                    onCancel={this.handleResetModalClose}
                    onOk={this.handleResetOk}
                    visible={this.state.isResetDataModalVisible}
                    okButtonProps={{
                        ghost: true,
                        icon: 'check',
                        type: 'danger',
                        loading: this.state.isResettingData ? true : false,
                    }}
                    cancelButtonProps={{ icon: 'close' }}
                    okText="Yes"
                    cancelText="No"
                >
                    <Text>
                        <Icon theme="twoTone" twoToneColor="red" type="warning" /> Are you sure you
                        want to reset AI data? This is a one-way action and is irreversible
                    </Text>
                </Modal>
            </React.Fragment>
        );
    }

    render() {
        return (
            <div className={styles.Container}>
                {this.props.current_user.data.is_system_admin && !this.props.companies.data.length
                    ? this.renderLoader()
                    : this.renderContent()}
            </div>
        );
    }
}

function mapStateToProps({ ai_learn_reports, companies, current_user }) {
    return {
        ai_learn_reports,
        companies,
        current_user,
        buttons: current_user.data.menu.buttons,
    };
}

export default connect(mapStateToProps, {
    addGuideAiLearn,
    fetchCompanyList,
    fetchAiLearnReports,
    resetAiLearnReports,
    removeGuideAiLearn,
})(AnalyticsLearn);
