import React from 'react';

function Sheet(props) {
    const { size } = props;

    //default data
    let iconSize = 16;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="2" y="2" width="12" height="12" rx="2" fill="white" />
            <path
                d="M12.6404 2H3.18231C2.53202 2 2 2.53202 2 3.18229V12.6995C2 13.4089 2.5911 14 3.30047 14H12.6995C13.4089 14 14 13.4089 14 12.6995V3.3006C13.9409 2.53207 13.4089 2.00005 12.6404 2.00005L12.6404 2ZM7.32018 11.1626H3.89167V9.86213H7.32018V11.1626ZM7.32018 8.62081H3.89167V7.32036H7.32018V8.62081ZM7.32018 6.07879H3.89167V4.77834H7.32018V6.07879ZM12.0494 11.1626H8.62085V9.86213H12.0494V11.1626ZM12.0494 8.62081H8.62085V7.32036H12.0494V8.62081ZM12.0494 6.07879H8.62085V4.77834H12.0494V6.07879Z"
                fill="#6FCD5F"
            />
        </svg>
    );
}

export default Sheet;
