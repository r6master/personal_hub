import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../../Style/Usage.css';
import { BorderLinearRedProgress, BorderLinearBlueProgress } from '../../Style/UsageStyle';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import numberFormatter from '../../../../utils/numberFormatter';
import Chart from 'chart.js/auto';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { setCompanies, resetCompanyUsageData } from '../../../../actions';
import CompanyFilterDropdown from '../../../Common/SelectBox/CompanyFilterDropdown';
import Calendar from '../../../Common/Icon/Calendar';
import ChevronDown from '../../../Common/Icon/ChevronDown';

const CompanyUsage = () => {
    const dispatch = useDispatch();
    const currentUser = useSelector(state => state.current_user.data);
    const companies = useSelector(state => state.companies.companies);
    const [companyData, setCompanyData] = React.useState();
    const [companyId, setCompanyId] = useState('');
    const ref = React.useRef();
    const [targetDate, setTargetDate] = useState(new Date());
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    useEffect(() => {
        return () => dispatch(resetCompanyUsageData());
    }, []);

    const handleSelect = element => {
        setCompanyId(element.id);
        const startDate = new Date(
            Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), 1, 0, 0, 0),
        );
        const lastDate = new Date(
            Date.UTC(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59),
        );
        fetchUsageData(element.id, null, startDate.toUTCString(), lastDate.toUTCString());
    };

    React.useEffect(async () => {
        if (!companies || companies.length === 0) {
            fetchCompanies();
            return;
        }
        const date = new Date();
        const startDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), 1, 0, 0, 0));
        const lastDate = new Date(Date.UTC(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59));
        if (companies.length > 0) {
            if (currentUser.is_system_admin) {
                fetchUsageData(
                    companies[0].id,
                    null,
                    startDate.toUTCString(),
                    lastDate.toUTCString(),
                );
                setCompanyId(companies[0].id);
            } else {
                fetchUsageData(
                    currentUser.company_id,
                    null,
                    startDate.toUTCString(),
                    lastDate.toUTCString(),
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

    React.useEffect(() => {
        renderChart();
    }, [ref, companyData]);

    const fetchUsageData = async (company_id, user_id, startDate, lastDate) => {
        const request = await axios.get(
            `/api/company_usage?company_id=${company_id}&user_id=${user_id}&startDate=${startDate}&lastDate=${lastDate}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setCompanyData(result);
        }
    };

    const renderItemBox = ({ title, data, value, description }) => {
        if (title === 'Storage' || title === 'Streaming') {
            return (
                <div className="Item">
                    <label className="Stylized_Caption2 title">{title}</label>
                    <label className="Headings_H5 data">{data}</label>
                    <div className="ProgressBar">
                        <BorderLinearRedProgress variant="determinate" value={value} />
                    </div>
                    <label className="Stylized_Caption2 description">{description}</label>
                </div>
            );
        }
        if (title === 'Content' || title === 'User') {
            return (
                <div className="Item">
                    <label className="Stylized_Caption2 title">{title}</label>
                    <label className="Headings_H5 data">{data}</label>
                    <div className="ProgressBar">
                        <BorderLinearBlueProgress variant="determinate" value={value} />
                    </div>
                    <label className="Stylized_Caption2 description">{description}</label>
                </div>
            );
        }

        return (
            <div className="Item">
                <label className="Stylized_Caption2 title">{title}</label>
                <label className="Headings_H5 data">{data}</label>
            </div>
        );
    };

    const renderCurrentUsage = () => {
        let result = [];
        let data = [];
        if (
            companyData &&
            companyData.storage &&
            companyData.storage.current &&
            companyData.storage.max
        ) {
            data.push({
                title: 'Storage',
                data: `${Math.round(
                    (companyData.storage.current / companyData.storage.max) * 100,
                )}%`,
                value: (companyData.storage.current / companyData.storage.max) * 100,
                description: `${numberFormatter(
                    companyData.storage.current,
                    1,
                )} of ${numberFormatter(companyData.storage.max, 1)} used`,
            });
        } else {
            data.push({
                title: 'Storage',
                data: `0%`,
                value: 0,
                description: `0 of 0 used`,
            });
        }
        if (
            companyData &&
            companyData.streaming &&
            companyData.streaming.current &&
            companyData.streaming.max
        ) {
            data.push({
                title: 'Streaming',
                data: `${Math.round(companyData.streaming.current)}min`,
                value: (companyData.streaming.current / companyData.streaming.max) * 100,
                description: `${companyData.streaming.max - companyData.streaming.current}min of ${
                    companyData.streaming.max
                } min left`,
            });
        } else {
            data.push({
                title: 'Streaming',
                data: `0min`,
                value: 0,
                description: `0min of 0min left`,
            });
        }
        if (
            companyData &&
            companyData.content &&
            companyData.content.current &&
            companyData.content.max
        ) {
            data.push({
                title: 'Content',
                data: `${Math.round(companyData.content.current)}ea`,
                value: (companyData.content.current / companyData.content.max) * 100,
                description: `${companyData.content.current}ea of ${companyData.storage.max}ea used`,
            });
        } else {
            data.push({
                title: 'Content',
                data: `0ea`,
                value: 0,
                description: `0ea of 0 ea`,
            });
        }
        if (companyData && companyData.user && companyData.user.current && companyData.user.max) {
            data.push({
                title: 'User',
                data: `${Math.round(companyData.user.current)}ea`,
                value: (companyData.user.current / companyData.user.max) * 100,
                description: `${companyData.user.current}ea of ${companyData.user.max}ea used`,
            });
        } else {
            data.push({
                title: 'User',
                data: `0ea`,
                value: 0,
                description: `0ea of 0 ea`,
            });
        }
        for (let item of data) {
            result.push(<>{renderItemBox(item)}</>);
        }
        return result;
    };

    const renderMonthlyUsage = () => {
        let result = [];
        let data = [];
        if (companyData && companyData.space && companyData.space.total_count) {
            const n1 = Math.round(companyData.space.total_count);
            const cn1 = n1.toString().replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');

            data.push({
                title: 'Total created spaces',
                data: `${cn1}`,
            });
        } else {
            data.push({
                title: 'Total created spaces',
                data: `0`,
            });
        }

        if (companyData && companyData.space && companyData.space.total_users_count) {
            const n1 = Math.round(companyData.space.total_users_count);
            const cn1 = n1.toString().replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');

            data.push({
                title: 'Total Users',
                data: `${cn1}`,
            });
        } else {
            data.push({
                title: 'Total Users',
                data: `0`,
            });
        }

        if (companyData && companyData.space && companyData.space.sum) {
            const n1 = Math.round(companyData.space.sum);
            const cn1 = n1.toString().replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');

            data.push({
                title: 'Total Streaming',
                data: `${cn1}min`,
            });
        } else {
            data.push({
                title: 'Total Streaming',
                data: `0min`,
            });
        }

        if (companyData && companyData.space && companyData.space.avg) {
            const n1 = Math.round(companyData.space.avg);
            const cn1 = n1.toString().replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');

            data.push({
                title: 'Average duration/space',
                data: `${cn1}min`,
            });
        } else {
            data.push({
                title: 'Average duration/space',
                data: `0min`,
            });
        }

        if (companyData && companyData.space && companyData.space.day_users_count_avg) {
            const n1 = Math.round(companyData.space.day_users_count_avg);
            const cn1 = n1.toString().replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');

            data.push({
                title: 'Average user/day',
                data: `${cn1}`,
            });
        } else {
            data.push({
                title: 'Average user/day',
                data: `0`,
            });
        }

        let items = [];

        for (let item of data) {
            items.push(<>{renderItemBox(item)}</>);
        }

        result.push(
            <div className="BoxContainer">
                {items[0]}
                {items[1]}
                {items[2]}
            </div>,
        );
        result.push(
            <div className="BoxContainer">
                {items[3]}
                {items[4]}
            </div>,
        );

        return result;
    };

    const renderChart = () => {
        if (!companyData) return;
        const space_data = [...companyData?.space?.daily_total];
        const user_data = [...companyData?.space?.daily_users_total];
        let chart = document.getElementById('spaceUsageGraph');
        if (chart) ref.current.removeChild(chart);

        let canvas = document.createElement('canvas');
        canvas.id = 'spaceUsageGraph';

        const ctx = canvas.getContext('2d');
        ctx.canvas.height = 100;
        ref.current.appendChild(canvas);

        let gradient = ctx.createLinearGradient(0, 25, 0, 300);
        gradient.addColorStop(0, 'rgba(0, 207, 222, 0.2)');
        gradient.addColorStop(1, 'rgba(253, 221, 72, 0.001)');

        const spaceMaxStep = space_data.reduce((prev, value) => {
            return prev.count >= value.count ? prev : value;
        });
        const userMaxStep = user_data.reduce((prev, value) => {
            return prev.count >= value.count ? prev : value;
        });
        const max = spaceMaxStep.count > userMaxStep.count ? spaceMaxStep.count : userMaxStep.count;
        const step = parseInt(max / 4);

        new Chart(canvas.id, {
            type: 'line',
            options: {
                scales: {
                    y: {
                        ticks: {
                            stepSize: step,
                        },
                    },
                },
                elements: {
                    line: {
                        tension: 0.4,
                    },
                },
                responsive: true,
                plugins: {
                    legend: {
                        display: false,
                    },
                },
            },
            data: {
                labels: space_data.map(row => row.day),
                datasets: [
                    {
                        fill: true,
                        backgroundColor: gradient,
                        pointBackgroundColor: 'rgba(0, 207, 222, 1)',
                        borderColor: 'rgba(0, 207, 222, 1)',
                        lineTension: 0.2,
                        borderWidth: 2,
                        pointRadius: 3,
                        data: space_data.map(row => row.count),
                    },
                    {
                        fill: true,
                        backgroundColor: gradient,
                        pointBackgroundColor: '#3E7BFA',
                        borderColor: '#3E7BFA',
                        lineTension: 0.2,
                        borderWidth: 2,
                        pointRadius: 3,
                        data: user_data.map(row => row.count),
                    },
                ],
            },
        });
    };

    const handleDateChange = async newValue => {
        setIsCalendarOpen(false)
        setTargetDate(newValue);
        const startDate = new Date(
            Date.UTC(newValue.getFullYear(), newValue.getMonth(), 1, 0, 0, 0),
        );
        const lastDate = new Date(
            Date.UTC(newValue.getFullYear(), newValue.getMonth() + 1, 0, 23, 59, 59),
        );
        fetchUsageData(companyId, null, startDate.toUTCString(), lastDate.toUTCString());
    };

    const changeButtonCSS = () => {
        let result = 'CalendarBox';
        if (isCalendarOpen) {
            result = result + ' On';
        }
        return result;
    };

    const CustomInput = ({ value, onClick }) => (
        <div className="DatePickerInputContainer">
            <button
                className={changeButtonCSS()}
                onClick={() => {
                    setIsCalendarOpen(!isCalendarOpen);
                }}
            >
                <Calendar color="#3E7BFA" size="20" />
                <div className="Label_L4 DateValue">{value}</div>
                <div className={isCalendarOpen ? 'DropDownOn' : 'DropDownOff'}>
                    <ChevronDown color="#28293D" />
                </div>
            </button>
        </div>
    );

    return (
        <div className="UsageContainer">
            <CompanyFilterDropdown onChange={handleSelect} isExcludeAll={true} />
            <div className="Content">
                <label className="Headings_H2 MainTitle">Company Usage</label>
                <div className="CurrentUsage">
                    <label className="Headings_H5 MainTitle">Current Usage</label>
                    <div className="Content">{renderCurrentUsage()}</div>
                </div>
                <div className="MonthlyUsage">
                    <label className="Headings_H5 MainTitle">Monthly Usage</label>
                    <div>
                        <DatePicker
                            selected={targetDate}
                            onChange={date => handleDateChange(date)}
                            dateFormat="MMMM yyyy"
                            showMonthYearPicker
                            customInput={<CustomInput />}
                            open={isCalendarOpen}
                        />
                    </div>
                    <div className="SummaryContainer">
                        <label className="Headings_H6 SubTitle">Summary</label>
                        <div className="Content">{renderMonthlyUsage()}</div>
                    </div>
                    <div className="SpaceUsageGraph">
                        <label className="Headings_H6 SubTitle">Space Usage Graph</label>
                        <div className="Content" ref={ref}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanyUsage;
