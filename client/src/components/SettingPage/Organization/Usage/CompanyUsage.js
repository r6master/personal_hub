import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchCompanyUsageChartData,
    fetchCompanyUsageData,
    resetCompanyUsageData,
} from '../../../../actions';
import CompanyFilterDropdown from '../../../Common/SelectBox/CompanyFilterDropdown';
import { UsageDatePicker } from '../../Style/OrganizationStyle';
import styles from '../../Style/Organization.module.css';
import { TextField } from '@mui/material';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';
import BarType from './BarType';
import ChartType from './ChartType';

const CompanyUsage = () => {
    const dispatch = useDispatch();
    const companies = useSelector(state => state.companies.companies);
    const currentUser = useSelector(state => state.current_user.data);
    const companyUsage = useSelector(state => state.company_usage);

    const [date, setDate] = useState(new Date());
    const [companyId, setCompanyId] = useState('');

    const bar_type = companyUsage.bar_type;
    const chart_type = companyUsage.chart_type;

    useEffect(() => {
        return () => dispatch(resetCompanyUsageData());
    }, []);

    React.useEffect(async () => {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;
        if (companies.length > 0) {
            if (currentUser.is_system_admin) {
                dispatch(fetchCompanyUsageData(companies[0].id, null, currentYear, currentMonth));
                setCompanyId(companies[0].id);
            } else {
                dispatch(
                    fetchCompanyUsageData(currentUser.company_id, null, currentYear, currentMonth),
                );
                setCompanyId(currentUser.company_id);
            }
        }
    }, [companies]);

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

    const handleSelect = element => {
        setCompanyId(element.id);
        dispatch(
            fetchCompanyUsageData(
                element.id,
                null,
                new Date(date).getFullYear(),
                new Date(date).getMonth() + 1,
            ),
        );
    };

    return (
        <div className={styles.Container}>
            <>
                <CompanyFilterDropdown onChange={handleSelect} isExcludeAll={true} />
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
            </>
        </div>
    );
};

export default CompanyUsage;
