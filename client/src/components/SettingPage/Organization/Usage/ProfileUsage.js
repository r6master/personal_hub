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

const ProfileUsage = () => {
    const dispatch = useDispatch();
    const currentUser = useSelector(state => state.current_user.data);
    const [personalData, setPersonalData] = React.useState();
    const ref = React.useRef();
    const [targetDate, setTargetDate] = useState(new Date());

    React.useEffect(() => {
        renderChart();
    }, [ref, personalData]);

    useEffect(() => {
        const date = new Date();
        const startDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), 1, 0, 0, 0));
        const lastDate = new Date(Date.UTC(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59));

        fetchPersonalUsageData(currentUser.id, startDate.toUTCString(), lastDate.toUTCString());
    }, []);

    const fetchPersonalUsageData = async (user_id, startDate, lastDate) => {
        const request = await axios.get(
            `/api/personal_usage?user_id=${user_id}&startDate=${startDate}&lastDate=${lastDate}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setPersonalData(result);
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
        if (title === 'Content') {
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
            personalData &&
            personalData.storage &&
            personalData.storage.current &&
            personalData.storage.max
        ) {
            data.push({
                title: 'Storage',
                data: `${Math.round(
                    (personalData.storage.current / personalData.storage.max) * 100,
                )}%`,
                value: (personalData.storage.current / personalData.storage.max) * 100,
                description: `${numberFormatter(
                    personalData.storage.current,
                    1,
                )} of ${numberFormatter(personalData.storage.max, 1)} used`,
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
            personalData &&
            personalData.streaming &&
            personalData.streaming.current &&
            personalData.streaming.max
        ) {
            data.push({
                title: 'Streaming',
                data: `${Math.round(
                    (personalData.streaming.current / personalData.streaming.max) * 100,
                )}min`,
                value: (personalData.streaming.current / personalData.streaming.max) * 100,
                description: `${personalData.streaming.current}min of ${personalData.streaming.max} min left`,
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
            personalData &&
            personalData.content &&
            personalData.content.current &&
            personalData.content.max
        ) {
            data.push({
                title: 'Content',
                data: `${Math.round(
                    (personalData.content.current / personalData.content.max) * 100,
                )}ea`,
                value: (personalData.content.current / personalData.content.max) * 100,
                description: `${personalData.content.current}ea of ${personalData.storage.max}ea used`,
            });
        } else {
            data.push({
                title: 'Content',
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
        if (personalData && personalData.space && personalData.space.total_count) {
            const n1 = Math.round(personalData.space.total_count);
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

        if (personalData && personalData.space && personalData.space.sum) {
            const n1 = Math.round(personalData.space.sum);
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

        if (personalData && personalData.space && personalData.space.avg) {
            const n1 = Math.round(personalData.space.avg);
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
        return result;
    };

    const renderChart = () => {
        if (!personalData) return;
        const data = [...personalData?.space?.daily_total];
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

        const maxStep = data.reduce((prev, value) => {
            return prev.count >= value.count ? prev : value;
        });
        const step = parseInt(maxStep.count / 4);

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
                labels: data.map(row => row.day),
                datasets: [
                    {
                        fill: true,
                        backgroundColor: gradient,
                        pointBackgroundColor: 'rgba(0, 207, 222, 1)',
                        borderColor: 'rgba(0, 207, 222, 1)',
                        lineTension: 0.2,
                        borderWidth: 2,
                        pointRadius: 3,
                        data: data.map(row => row.count),
                    },
                ],
            },
        });
    };

    const handleDateChange = async newValue => {
        setTargetDate(newValue);
        const startDate = new Date(
            Date.UTC(newValue.getFullYear(), newValue.getMonth(), 1, 0, 0, 0),
        );
        const lastDate = new Date(
            Date.UTC(newValue.getFullYear(), newValue.getMonth() + 1, 0, 23, 59, 59),
        );
        fetchPersonalUsageData(currentUser.id, startDate.toUTCString(), lastDate.toUTCString());
    };

    return (
        <div className="UsageContainer">
            <div className="Content">
                <label className="Headings_H2 MainTitle">Usage</label>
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
                            dateFormat="MM/yyyy"
                            showMonthYearPicker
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

export default ProfileUsage;
