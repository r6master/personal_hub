import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
// import { Progress, Typography } from 'antd';
import {
    fetchPersonalUsageChartData,
    fetchPersonalUsageData,
    resetPersonalUsageData,
} from '../../../../actions';
import styles from '../../Style/Organization.module.css';
import Typography from '@mui/material/Typography';
import {
    BorderLinearProgress,
    BorderLinearProgressRed,
    StatInfo,
    UsageDatePicker,
    UsageLabel,
    UsagePercent,
} from '../../Style/OrganizationStyle';
import { TextField } from '@mui/material';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';
import { getDaysInMonth } from 'date-fns';
import UsageBarChart from './UsageBarChart';
import 'chart.js/auto';

const ProfileUsage = () => {
    const dispatch = useDispatch();
    const currentUser = useSelector(state => state.current_user.data);
    const personalUsage = useSelector(state => state.personal_usage);
    // const systemUsage = useSelector(state => state.system_usage.data);

    const [date, setDate] = useState(new Date());
    const chart_type = personalUsage.chart_type;
    const bar_type = personalUsage.bar_type;

    useEffect(() => {
        async function fetchData() {
            if (!currentUser) return;
            await dispatch(
                fetchPersonalUsageData(
                    currentUser.id,
                    new Date().getFullYear(),
                    new Date().getMonth() + 1,
                ),
            );
        }
        fetchData();
        return () => dispatch(resetPersonalUsageData());
    }, [dispatch, currentUser]);

    const handleDateChange = async newValue => {
        setDate(newValue);
        await dispatch(
            fetchPersonalUsageChartData(
                currentUser.id,
                new Date(newValue).getFullYear(),
                new Date(newValue).getMonth() + 1,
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

    const getSpaceStat = item => {
        const currentStreaming = bar_type.streaming.current;
        const totalSpaces = chart_type[item].reduce((acc, cur) => {
            return acc + parseInt(cur.users);
        }, 0);

        return `opened: ${totalSpaces ? totalSpaces : 0} times, average duration: ${
            totalSpaces ? (currentStreaming / totalSpaces).toFixed() : 0
        }min/space`;
    };

    return (
        <div className={styles.Container}>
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
            {Object.keys(personalUsage.bar_type).map((item, index) => {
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
                            <BorderLinearProgress variant="determinate" value={usagePercentage} />
                        ) : (
                            <BorderLinearProgressRed
                                variant="determinate"
                                value={usagePercentage}
                            />
                        )}
                        <Typography variant="caption" style={UsagePercent}>
                            {getPercentageResult(item)}
                        </Typography>
                    </div>
                );
            })}

            {Object.keys(personalUsage.chart_type).map((item, index) => {
                return (
                    <div className={styles.ChartContainer} key={index}>
                        <div className={styles.ChartHeader}>
                            <Typography variant="h6" style={UsageLabel}>
                                {getLabel(item)}
                            </Typography>
                            <Typography style={StatInfo}>{getSpaceStat(item)}</Typography>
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
        </div>
    );
};

export default ProfileUsage;
