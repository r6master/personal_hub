import React from 'react';

import Typography from '@mui/material/Typography';
import {
    BorderLinearProgress,
    BorderLinearProgressRed,
    UsageLabel,
    UsagePercent,
} from '../../Style/OrganizationStyle';
import styles from '../../Style/Organization.module.css';

import 'chart.js/auto';

function BarType(props) {
    const { bar_type } = props;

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
        return `${
            maxUsage ? ((currentUsage / maxUsage) * 100).toFixed() : 0
        }% (${currentUsage}min of ${maxUsage ? maxUsage : 0}min) used`;
    };

    const printGuideResult = (currentUsage, maxUsage) => {
        return `${(currentUsage / maxUsage) * 100}% (${currentUsage}ea of ${maxUsage}ea) used`;
    };
    const printUserResult = (currentUsage, maxUsage) => {
        return `${(currentUsage / maxUsage) * 100}% (${currentUsage}ea of ${maxUsage}ea) used`;
    };

    return (
        <>
            {Object.keys(bar_type).map((item, index) => {
                console.log('bar type', bar_type);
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
                                value={parseInt(usagePercentage)}
                            />
                        ) : (
                            <BorderLinearProgressRed
                                variant="determinate"
                                value={
                                    parseInt(usagePercentage) >= 100
                                        ? 100
                                        : parseInt(usagePercentage)
                                }
                            />
                        )}
                        <Typography variant="caption" style={UsagePercent}>
                            {getPercentageResult(item)}
                        </Typography>
                    </div>
                );
            })}
        </>
    );
}

export default BarType;
