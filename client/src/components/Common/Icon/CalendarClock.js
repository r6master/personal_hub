import React from 'react';

function CalendarClock(props) {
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
                d="M20 10V7a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2h3m6-18v4M9 3v4m-5 4h5m7 4.2v1.688l.9 1.012m3.6-.9a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
            />
        </svg>
    );
}

export default CalendarClock;
