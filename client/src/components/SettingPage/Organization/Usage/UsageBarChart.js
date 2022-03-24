import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';

export const options = {
    plugins: {
        legend: {
            display: false,
        },
        tooltip: {
            enabled: false,
        },
    },
    scales: {
        yAxes: {
            beginAtZero: true,
            ticks: {
                stepSize: 1,
                min: 10,
            },
            grid: {
                display: false,
            },
        },
        xAxes: {
            title: {
                display: true,
                text: 'days',
            },
            beginAtZero: true,
            grid: {
                display: false,
            },
        },
    },
    // responsive:false,
    maintainAspectRatio: false,
};

const UsageBarChart = ({ month, dataTitle, monthlyData }) => {
    const [data, setData] = useState({});

    useEffect(() => {
        if (monthlyData.length !== 0) {
            const dataSet = monthlyData.map(data => {
                return { x: new Date(data.day).getDate(), y: data.users };
            });
            setData(dataSet);
        } else {
            return { x: 0, y: 0 };
        }
    }, [monthlyData]);

    const daysInMonth = [...Array(month + 1).keys()].slice(1);

    const spaceData = {
        labels: daysInMonth,
        datasets: [
            {
                backgroundColor: '#ff4d4f',
                borderColor: 'rgba(255,99,132,1)',
                borderWidth: 1,
                hoverBorderColor: 'rgba(255,99,132,1)',
                data,
            },
        ],
    };
    const userData = {
        labels: daysInMonth,
        datasets: [
            {
                backgroundColor: '#1890ff',
                borderColor: '#1990FF',
                borderWidth: 1,
                hoverBorderColor: 'rgba(72, 113, 247,1)',
                data,
            },
        ],
    };

    return (
        <>
            <Bar
                data={dataTitle === 'space' ? spaceData : userData}
                width={1000}
                height={220}
                options={options}
            />
        </>
    );
};

export default UsageBarChart;
