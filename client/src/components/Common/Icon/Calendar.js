import React from 'react';

const Calendar = props => {
    const { color, size } = props;

    //default data
    let iconColor = '#3E7BFA';
    let iconSize = 20;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <g id="* Icon / Content / Calendar / * Primary">
                <path
                    id="Line"
                    d="M3.3335 4.9987H6.66683V3.33203V6.66536V4.9987H13.3335V6.66536V3.33203V4.9987H16.6668V16.6654H3.3335V4.9987Z"
                    stroke={iconColor}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    id="Line_2"
                    opacity="0.3"
                    d="M5.8335 8.7487H14.1668"
                    stroke={iconColor}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </g>
        </svg>
    );
};

export default Calendar;
