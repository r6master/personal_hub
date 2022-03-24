import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchCompanyUsageChartData,
    fetchCompanyList,
    fetchCompanyUsageData,
    resetCompanyUsageData,
} from '../../../../actions';
import CompanyFilterDropdown from '../../../CompanyFilterDropdown';
import Typography from '@mui/material/Typography';
import Loader from '../../../Loader';
import {
    BorderLinearProgress,
    BorderLinearProgressRed,
    StatInfo,
    UsageDatePicker,
    UsageLabel,
    UsagePercent,
} from '../../Style/OrganizationStyle';
import styles from '../../Style/Organization.module.css';
import { TextField } from '@mui/material';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';
import { getDaysInMonth } from 'date-fns';
import UsageBarChart from './UsageBarChart';
import 'chart.js/auto';

const CompanyUsage = () => {
    const dispatch = useDispatch();
    const companyList = useSelector(state => state.companies.data);
    const currentUser = useSelector(state => state.current_user.data);
    const companyUsage = useSelector(state => state.company_usage);

    const [date, setDate] = useState(new Date());
    const [companyId, setCompanyId] = useState('');

    const year = new Date().getFullYear();
    const month = new Date().getMonth() + 1;

    const bar_type = companyUsage.bar_type;
    const chart_type = companyUsage.chart_type;

    useEffect(() => {
        const fetchData = async () => {
            if (!currentUser) return;

            if (currentUser.is_system_admin) {
                const request = await dispatch(fetchCompanyList());

                if (request.length > 0) {
                    await dispatch(fetchCompanyUsageData(request[0].id, null, year, month));
                    setCompanyId(request[0].id);
                }
            } else {
                await dispatch(fetchCompanyUsageData(currentUser.company_id, null, year, month));
                setCompanyId(currentUser.company_id);
            }
        };
        fetchData();

        return () => dispatch(resetCompanyUsageData());
    }, [dispatch, currentUser]);

    const handleDateChange = async newValue => {
        setDate(newValue);

        dispatch(
            fetchCompanyUsageChartData(
                companyId,
                null,
                new Date(newValue).getFullYear(),
                new Date(newValue).getMonth() + 1,
            ),
        );
    };

    const handleSelect = id => {
        setCompanyId(id);
        dispatch(
            fetchCompanyUsageData(
                id,
                null,
                new Date(date).getFullYear(),
                new Date(date).getMonth() + 1,
            ),
        );
    };

    const getLabel = item => {
        switch (item) {
            case 'storage':
                return 'Storage';
            case 'streaming':
                return 'Streaming';
            case 'guide':
                return 'Guide';
            case 'user':
                return 'User';
            case 'space':
                return 'Space';
            default:
                break;
        }
    };

    const getPercentageResult = item => {
        let currentUsage = parseInt(bar_type[item].current);
        let maxUsage = parseInt(bar_type[item].max);

        if (!currentUsage) {
            currentUsage = 0;
        }
        // if (!maxUsage) {
        //     maxUsage = 0;
        // }

        switch (item) {
            case 'storage':
                return printStorageResult(currentUsage, maxUsage);
            case 'streaming':
                return printStreamingResult(currentUsage, maxUsage);
            case 'guide':
                return printGuideResult(currentUsage, maxUsage);
            case 'user':
                return printUserResult(currentUsage, maxUsage);
            default:
                break;
        }
    };

    const printStorageResult = (currentUsage, maxUsage) => {
        return `${(currentUsage / maxUsage).toFixed(2) * 100}% (${(currentUsage / 1000).toFixed(
            2,
        )}GB of ${maxUsage / 1000}GB) used`;
    };

    const printStreamingResult = (currentUsage, maxUsage) => {
        return `${(
            (currentUsage / maxUsage) *
            100
        ).toFixed()}% (${currentUsage}min of ${maxUsage}min) used`;
    };

    const printGuideResult = (currentUsage, maxUsage) => {
        return `${(currentUsage / maxUsage) * 100}% (${currentUsage}ea of ${maxUsage}ea) used`;
    };
    const printUserResult = (currentUsage, maxUsage) => {
        return `${(currentUsage / maxUsage) * 100}% (${currentUsage}ea of ${maxUsage}ea) used`;
    };

    const getStatInfo = item => {
        switch (item) {
            case 'space':
                return getSpaceStat(item);
            case 'user':
                return getUserStat(item);
            default:
                break;
        }
    };

    const getSpaceStat = item => {
        const currentStreaming = bar_type.streaming.current;
        const totalSpaces = chart_type[item].reduce((acc, cur) => {
            return acc + parseInt(cur.users);
        }, 0);

        return `opened: ${totalSpaces ? totalSpaces : 0} times, average duration: ${
            totalSpaces ? (currentStreaming / totalSpaces).toFixed() : 0
        }min/space`;
    };

    const getUserStat = item => {
        const currentUsers = bar_type.user.current;
        const totalUsers = chart_type[item].reduce((acc, cur) => {
            return acc + parseInt(cur.users);
        }, 0);

        return `total: ${totalUsers ? totalUsers : 0} users, average users: ${
            totalUsers ? (currentUsers / getDaysInMonth(date)).toFixed() : 0
        }/day`;
    };

    return (
        <div className={styles.Container}>
            {currentUser.is_system_admin && !companyList.length ? (
                <Loader delay={1000} height="100%" tip="" />
            ) : (
                <>
                    <CompanyFilterDropdown companyList={companyList} onSelect={handleSelect} />
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DesktopDatePicker
                            label="Date"
                            views={['month', 'year']}
                            value={date}
                            inputFormat="yyyy-MM"
                            onChange={handleDateChange}
                            renderInput={params => (
                                <TextField {...params} size="small" style={UsageDatePicker} />
                            )}
                        />
                    </LocalizationProvider>
                    {Object.keys(bar_type).map((item, index) => {
                        const usagePercentage = (
                            (parseInt(bar_type[item].current) / parseInt(bar_type[item].max)) *
                            100
                        ).toFixed();

                        return (
                            <div className={styles.ProgressContainer} key={index}>
                                <Typography variant="h6" style={UsageLabel}>
                                    {getLabel(item)}
                                </Typography>

                                {usagePercentage < 80 ? (
                                    <BorderLinearProgress
                                        variant="determinate"
                                        value={usagePercentage}
                                    />
                                ) : (
                                    <BorderLinearProgressRed
                                        variant="determinate"
                                        value={usagePercentage >= 100 ? 100 : usagePercentage}
                                    />
                                )}
                                <Typography variant="caption" style={UsagePercent}>
                                    {getPercentageResult(item)}
                                </Typography>
                            </div>
                        );
                    })}

                    {Object.keys(chart_type).map((item, index) => {
                        return (
                            <div className={styles.ChartContainer} key={index}>
                                <div className={styles.ChartHeader}>
                                    <Typography variant="h6" style={UsageLabel}>
                                        {getLabel(item)}
                                    </Typography>
                                    <Typography style={StatInfo}>{getStatInfo(item)}</Typography>
                                </div>
                                <div className={styles.Chart}>
                                    <UsageBarChart
                                        dataTitle={item}
                                        month={getDaysInMonth(date)}
                                        monthlyData={
                                            chart_type[item].length === 0 ? [{}] : chart_type[item]
                                        }
                                    />
                                </div>
                            </div>
                        );
                    })}
                </>
            )}
        </div>
    );
};

export default CompanyUsage;
