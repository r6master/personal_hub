import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchCompanyUsageChartData,
    fetchCompanyUsageData,
    resetCompanyUsageData,
    resetCompanies,
    setCompanies
} from '../../../../actions';
import CompanyFilterDropdown from '../../../Common/SelectBox/CompanyFilterDropdown';
import BarType from './BarType';
import ChartType from './ChartType';
import DatePicker from 'react-datepicker';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import 'react-datepicker/dist/react-datepicker.css';
import styles from '../../Style/Organization.module.css';

const CompanyUsage = () => {
    const dispatch = useDispatch();
    const companies = useSelector(state => state.companies.companies);
    const currentUser = useSelector(state => state.current_user.data);
    const companyUsage = useSelector(state => state.company_usage);

    // const [date, setDate] = useState(new Date());
    const [companyId, setCompanyId] = useState('');
    const [targetDate, setTargetDate] = useState(new Date());

    const bar_type = companyUsage.bar_type;
    const chart_type = companyUsage.chart_type;

    useEffect(() => {
        fetchCompanies();
        return () => {
            dispatch(resetCompanyUsageData());
            dispatch(resetCompanies());
        };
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

    const fetchCompanies = async () => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setCompanies(result.companies));
        }
    };

    const handleDateChange = async newValue => {
        setTargetDate(newValue);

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
                new Date(targetDate).getFullYear(),
                new Date(targetDate).getMonth() + 1,
            ),
        );
    };

    return (
        <div className={styles.Container}>
            <>
                <CompanyFilterDropdown onChange={handleSelect} />
                <DatePicker
                    selected={targetDate}
                    onChange={date => handleDateChange(date)}
                    dateFormat="MM/yyyy"
                    showMonthYearPicker
                />
                <BarType bar_type={bar_type} />
                <ChartType chart_type={chart_type} bar_type={bar_type} date={targetDate} />
            </>
        </div>
    );
};

export default CompanyUsage;
