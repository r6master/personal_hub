import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import { Avatar} from 'antd';
import Loader from '../../Loader';
import CompanyFilterDropdown from '../../CompanyFilterDropdown';
import DataTable from '../../DataTable';
import ReportDetailCard from './ReportDetailCard';
import {
    fetchCompanyList,
    fetchReportData,
    fetchReportList,
    resetReportData,
    resetReportList,
} from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import styles from '../Style/Report.module.css';
import { Stack } from '@mui/material';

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
        title: 'DATE',
        field: 'time_report',
        searchable: false,
        render: ({ time_report }) => {
            const { fullDate } = getLocalTime(time_report);
            return <span>{fullDate}</span>;
        },
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
        },
    },
    {
        title: 'REPORT BY',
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
        headerStyle: { textAlign: 'center', whiteSpace: 'nowrap' },
        cellStyle: { textAlign: 'center' },
        searchable: false,
    },
    {
        title: 'COMPLETION',
        headerStyle: { textAlign: 'center' },
        cellStyle: {
            textAlign: 'center',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            minWidth: 100,
            maxWidth: 100,
        },
        render: ({ answered_task, total_task }) => (
            <span>{Math.round((parseInt(answered_task) / parseInt(total_task)) * 100)}%</span>
        ),
        searchable: false,
    },
];

class ReportList extends Component {
    constructor(props) {
        super(props);
        this.handleCompanySelect = this.handleCompanySelect.bind(this);
        this.handleRowClick = this.handleRowClick.bind(this);
    }

    async componentDidMount() {
        const { company_id, is_system_admin } = this.props.current_user.data;

        // 사용자가 시스템 어드민일시 회사 목록 요청
        if (is_system_admin) {
            const request = await this.props.fetchCompanyList();

            // 회사 목록이 1개 이상일경우 첫번째 회사 아이디 사용
            if (request.length > 0) {
                this.props.fetchReportList({
                    isMyReport: false,
                    companyId: request[0].id,
                });
            }
        } else {
            this.props.fetchReportList({ isMyReport: false, companyId: company_id });
        }
    }

    componentWillUnmount() {
        this.props.resetReportData();
    }

    handleRowClick({ report_id }) {
        this.props.fetchReportData(report_id);
    }

    handleCompanySelect(id) {
        this.props.fetchReportList({ isMyReport: false, companyId: id });
        this.props.resetReportData();
        this.setState({ selectedRow: null });
    }

    render() {
        return this.props.current_user.data.is_system_admin && !this.props.companies.data.length ? (
            <Loader delay={1000} height="100%" tip="" />
        ) : (
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
                <div className={styles.TableContainer}>
                    <CompanyFilterDropdown
                        companyList={this.props.companies.data}
                        onSelect={this.handleCompanySelect}
                    />
                    <DataTable
                        canDblClick
                        columns={columns}
                        data={this.props.reports.data}
                        height="67vh"
                        isLoading={this.props.reports.is_fetching}
                        onComponentUnmount={this.props.resetReportList}
                        onRowClick={this.handleRowClick}
                    />
                </div>
                <div className={styles.DetailCardHeight}>
                    <ReportDetailCard />
                </div>
            </Stack>
        );
    }
}

function mapStateToProps({ companies, current_user, reports }) {
    return {
        companies,
        current_user,
        reports,
    };
}

export default connect(mapStateToProps, {
    fetchCompanyList,
    fetchReportData,
    fetchReportList,
    resetReportData,
    resetReportList,
})(ReportList);
