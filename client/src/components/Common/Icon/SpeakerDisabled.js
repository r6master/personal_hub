import React from 'react';

function SpeakerDisabled(props) {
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
                d="M13 8.5V3l-3 2.5m3 12V21l-6-5H5a2 2 0 01-2-2v-4a2 2 0 011-1.732M3 3l18 18"
            />
        </svg>
    );
}

export default SpeakerDisabled;
