import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchPersonalUsageChartData,
    fetchPersonalUsageData,
    resetPersonalUsageData,
} from '../../../../actions';

import { UsageDatePicker } from '../../Style/OrganizationStyle';
import { TextField } from '@mui/material';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';
import BarType from './BarType';
import ChartType from './ChartType';
import styles from '../../Style/Organization.module.css';

const ProfileUsage = () => {
    const dispatch = useDispatch();
    const currentUser = useSelector(state => state.current_user.data);
    const personalUsage = useSelector(state => state.personal_usage);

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

            <BarType bar_type={bar_type} />
            <ChartType chart_type={chart_type} bar_type={bar_type} date={date} />
        </div>
    );
};

export default ProfileUsage;
