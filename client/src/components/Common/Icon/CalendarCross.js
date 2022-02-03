import React from 'react';

function CalendarCross(props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={props.color}
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M20 9V7a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2h3m6-18v4M9 3v4m-5 4h5m11 3l-7 7m0-7l7 7"
            />
        </svg>
    );
}

export default CalendarCross;
