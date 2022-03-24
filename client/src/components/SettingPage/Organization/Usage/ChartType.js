import React from 'react';

import Typography from '@mui/material/Typography';
import { StatInfo, UsageLabel } from '../../Style/OrganizationStyle';
import styles from '../../Style/Organization.module.css';
import { getDaysInMonth } from 'date-fns';
import UsageBarChart from './UsageChart';

function ChartType(props) {
    const { chart_type, bar_type, date } = props;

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
        <>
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
    );
}

export default ChartType;
