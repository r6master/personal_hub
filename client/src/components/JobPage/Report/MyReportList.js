import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import { Avatar } from 'antd';
import DataTable from '../../DataTable';
import ReportDetailCard from './ReportDetailCard';
import {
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

class MyReportList extends Component {
    constructor(props) {
        super(props);
        this.handleRowClick = this.handleRowClick.bind(this);
    }

    componentDidMount() {
        this.props.fetchReportList({ isMyReport: true });
    }

    componentWillUnmount() {
        this.props.resetReportData();
    }

    handleRowClick({ report_id }) {
        this.props.fetchReportData(report_id);
    }

    render() {
        return (
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
                <div className={styles.TableContainer}>
                    <DataTable
                        canDblClick
                        columns={columns}
                        data={this.props.reports.data}
                        height="75vh"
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

function mapStateToProps({ reports }) {
    return {
        reports,
    };
}

export default connect(mapStateToProps, {
    fetchReportData,
    fetchReportList,
    resetReportData,
    resetReportList,
})(MyReportList);
