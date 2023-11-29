import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../../Style/Usage.css';
import { BorderLinearRedProgress, BorderLinearBlueProgress } from '../../Style/UsageStyle';
import axios from 'axios';
import { fetchCompanyUsageData } from '../../../../actions';
import { checkTokenExpire } from '../../../../utils/auth';
import { formatDiskSizeFromMB, formatNumber, calculateRatioMaxed100, calculateRatio } from '../../../../utils/numberFormatter';
import Chart from 'chart.js/auto';
import { setCompanies, resetCompanyUsageData, resetCompanies } from '../../../../actions';
import CompanyFilterDropdown from '../../../Common/SelectBox/CompanyFilterDropdown';
import CustomDatePicker from './CustomDatePicker';
import { extractYearMonth } from '../../../../utils/formatTime';

const CompanyUsage = () => {
    const dispatch = useDispatch();
    const currentUser = useSelector(state => state.current_user.data);
    const companies = useSelector(state => state.companies.companies);
    const [companyID, setCompanyID] = useState(null);
    const companyUsage = useSelector(state => state.company_usage);
    const ref = React.useRef();
    const targetDate = React.useRef(null);
    // const [companyUsage, setCompanyData] = React.useState();
    
    React.useEffect(() => {
        targetDate.current = new Date();

        if(currentUser) {
            if(currentUser.is_system_admin) {
                //전체 회사 목록 불러오기
                fetchCompanies();
            } else {
                //현재 사용자의 회사 ID로 사용량 데이터 불러오기
                setCompanyID(currentUser.company_id);
            }
        }
        
        return () => {
            dispatch(resetCompanyUsageData());
            dispatch(resetCompanies());
        };
    }, []);

    React.useEffect(() => {
        if (!companies || companies.length === 0) {
            return;
        }
        setCompanyID(companies[0].id);
    }, [companies]);


    React.useEffect(() => {
        renderChart();
    }, [companyUsage]);

    React.useEffect(() => {
        if(!companyID) return;

        const {year, month} = extractYearMonth(targetDate.current);
        dispatch(fetchCompanyUsageData(companyID, year, month));
    }, [companyID]);

    const handleCompanySelect = element => {
        setCompanyID(element.id);

        const {year, month} = extractYearMonth(targetDate.current);
        dispatch(fetchCompanyUsageData(companyID, year, month));
    };

    const handleDateChange = async newValue => {
        targetDate.current = newValue;

        const {year, month} = extractYearMonth(targetDate.current);
        dispatch(fetchCompanyUsageData(companyID, year, month));
    };

    const fetchCompanies = async () => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setCompanies(result.companies));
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
            companyUsage &&
            companyUsage.storage &&
            companyUsage.storage.current &&
            companyUsage.storage.max
        ) {
            data.push({
                title: 'Storage',
                data: `${calculateRatioMaxed100(companyUsage.storage.current, companyUsage.storage.max, 0)} %`,
                value: calculateRatioMaxed100(companyUsage.storage.current, companyUsage.storage.max, 0),
                description: `${formatDiskSizeFromMB(
                    companyUsage.storage.current,
                    1,
                )} out of ${formatDiskSizeFromMB(companyUsage.storage.max, 1)} used`,
            });
        } else {
            data.push({
                title: 'Storage',
                data: `0 %`,
                value: 0,
                description: `0 out of 0 used`,
            });
        }
        if (
            companyUsage &&
            companyUsage.streaming &&
            companyUsage.streaming.current &&
            companyUsage.streaming.max
        ) {
            data.push({
                title: 'Streaming',
                data: `${formatNumber(companyUsage.streaming.current)} min`,
                value: calculateRatioMaxed100(companyUsage.streaming.current, companyUsage.streaming.max, 0),
                description: `${formatNumber(
                    companyUsage.streaming.current,
                )} min out of ${formatNumber(companyUsage.streaming.max)} min streamed`,
            });
        } else {
            data.push({
                title: 'Streaming',
                data: `0 min`,
                value: 0,
                description: `0 min out of 0 min streamed`,
            });
        }
        if (
            companyUsage &&
            companyUsage.content &&
            companyUsage.content.current &&
            companyUsage.content.max
        ) {
            data.push({
                title: 'Content',
                data: `${formatNumber(companyUsage.content.current)} ea`,
                value: calculateRatioMaxed100(companyUsage.content.current, companyUsage.content.max, 0),
                description: `${formatNumber(companyUsage.content.current)} ea out of ${formatNumber(
                    companyUsage.content.max,
                )} ea used`,
            });
        } else {
            data.push({
                title: 'Content',
                data: `0 ea`,
                value: 0,
                description: `0ea out of 0 ea`,
            });
        }
        if (companyUsage && companyUsage.user && companyUsage.user.current && companyUsage.user.max) {
            data.push({
                title: 'User',
                data: `${formatNumber(companyUsage.user.current)} users`,
                value: calculateRatioMaxed100(companyUsage.user.current, companyUsage.user.max, 0),
                description: `${formatNumber(companyUsage.user.current)}out of ${formatNumber(
                    companyUsage.user.max,
                )} used`,
            });
        } else {
            data.push({
                title: 'User',
                data: `0 user`,
                value: 0,
                description: `0 out of 0`,
            });
        }
        for (let item of data) {
            result.push(
                <div key={`${currentUser.company_id} ${item.title}`}>{renderItemBox(item)}</div>,
            );
        }
        return result;
    };

    const renderMonthlyUsage = () => {
        let result = [];
        let data = [];
        if (companyUsage && companyUsage.space && companyUsage.space.total_count) {
            data.push({
                title: 'Total spaces',
                data: `${formatNumber(companyUsage.space.total_count)}`,
            });
        } else {
            data.push({
                title: 'Total spaces',
                data: `0`,
            });
        }

        if (companyUsage && companyUsage.space && companyUsage.space.total_users_count) {
            data.push({
                title: 'Cumulative Active Users',
                data: `${formatNumber(companyUsage.space.total_users_count)}`,
            });
        } else {
            data.push({
                title: 'Cumulative Active Users',
                data: `0`,
            });
        }

        if (companyUsage && companyUsage.space && companyUsage.space.sum) {
            data.push({
                title: 'Total Spaced Duration',
                data: `${formatNumber(companyUsage.space.sum)} min`,
            });
        } else {
            data.push({
                title: 'Total Spaced Duration',
                data: `0 min`,
            });
        }

        if (companyUsage && companyUsage.space && companyUsage.space.avg) {
            data.push({
                title: 'Average duration/space',
                data: `${formatNumber(companyUsage.space.avg)} min`,
            });
        } else {
            data.push({
                title: 'Average duration/space',
                data: `0 min`,
            });
        }

        if (companyUsage && companyUsage.space && companyUsage.space.total_users_count) {
            data.push({
                title: 'Average user/day',
                data: `${calculateRatio(companyUsage.space.total_users_count, companyUsage.space.daily_total.length, 1, true)}`,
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
            <div className="BoxContainer" key={`${currentUser.company_id}-1row`}>
                {items[0]}
                {items[1]}
                {items[2]}
            </div>,
        );
        result.push(
            <div className="BoxContainer" key={`${currentUser.company_id}-2row`}>
                {items[3]}
                {items[4]}
            </div>,
        );

        return result;
    };

    const renderChart = () => {
        //아직 데이터가 없으면 그래프를 그리지 않는다.
        if (companyUsage.is_fetching !== false) return;
        const space_data = [...companyUsage?.space?.daily_total];
        const user_data = [...companyUsage?.space?.daily_users_total];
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

    return (
        <div className="UsageContainer">
            <div className="Content">
                <div className="HeaderContainer">
                    <label className="Headings_H2 MainTitle">Company Usage</label>
                    <CompanyFilterDropdown onChange={handleCompanySelect} defaultValue={companyID} />
                </div>
                <div className="CurrentUsage">
                    <label className="Headings_H5 MainTitle">Current Usage</label>
                    <div className="Content ContentList">{renderCurrentUsage()}</div>
                </div>
                <div className="MonthlyUsage">
                    <div className="HeaderContainer">
                        <label className="Headings_H5 MainTitle">Monthly Usage</label>
                        <div>
                            <CustomDatePicker onChange={handleDateChange} value={targetDate.current} />
                        </div>
                    </div>
                    <div className="SummaryContainer">
                        <label className="Headings_H6 SubTitle">Summary</label>
                        <div className="Content ContentList">{renderMonthlyUsage()}</div>
                    </div>
                    <div className="SpaceUsageGraph">
                        <label className="Headings_H6 SubTitle">Space Usage Graph</label>
                        <div className="Content ContentList" ref={ref}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanyUsage;
