import React from 'react';

function MicrophoneDisabled(props) {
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
                d="M15 10.5V6a3 3 0 00-5.83-1M12 18a6 6 0 01-6-6m6 6a6.01 6.01 0 001.5-.189M12 18v3m6-9a6.01 6.01 0 01-.189 1.5M12 21h3m-3 0H9M3 3l18 18"
            />
        </svg>
    );
}

export default MicrophoneDisabled;
