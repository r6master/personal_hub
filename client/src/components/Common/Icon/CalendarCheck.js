import React from 'react';

function CalendarCheck(props) {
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
                d="M20 12V7a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2h2m7-18v4M9 3v4m-5 4h16m-.143 4l-6.2 6.2L11 18.543"
            />
        </svg>
    );
}

export default CalendarCheck;
