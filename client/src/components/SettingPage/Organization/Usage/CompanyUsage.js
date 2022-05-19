import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchCompanyUsageChartData,
    fetchCompanyList,
    fetchCompanyUsageData,
    resetCompanyUsageData,
} from '../../../../actions';
import CompanyFilterDropdown from '../../../CompanyFilterDropdown';
import Loader from '../../../Loader';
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
    const companyList = useSelector(state => state.companies.data);
    const currentUser = useSelector(state => state.current_user.data);
    const companyUsage = useSelector(state => state.company_usage);

    const [date, setDate] = useState(new Date());
    const [companyId, setCompanyId] = useState('');

    const bar_type = companyUsage.bar_type;
    const chart_type = companyUsage.chart_type;

    useEffect(() => {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;

        const fetchData = async () => {
            if (!currentUser) return;

            if (currentUser.is_system_admin) {
                const request = await dispatch(fetchCompanyList());

                if (request.length > 0) {
                    await dispatch(
                        fetchCompanyUsageData(request[0].id, null, currentYear, currentMonth),
                    );
                    setCompanyId(request[0].id);
                }
            } else {
                await dispatch(
                    fetchCompanyUsageData(currentUser.company_id, null, currentYear, currentMonth),
                );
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
                    <BarType bar_type={bar_type} />
                    <ChartType chart_type={chart_type} bar_type={bar_type} date={date} />
                </>
            )}
        </div>
    );
};

export default CompanyUsage;
