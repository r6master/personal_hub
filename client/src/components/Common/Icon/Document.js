import React from 'react';

function Document(props) {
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
                d="M12.6404 2H3.18231C2.53202 2 2 2.53202 2 3.18229V12.6995C2 13.4089 2.5911 14 3.30047 14H12.6995C13.4089 14 14 13.4089 14 12.6995V3.3006C13.9409 2.53207 13.4089 2.00005 12.6404 2.00005L12.6404 2ZM7.97051 10.6306H3.89167V9.33012H7.97051V10.6306ZM12.0494 8.02951H3.89167V6.78814H12.0494V8.02951ZM12.0494 5.48774H3.89167V4.18729H12.0494V5.48774Z"
                fill="#3E7BFA"
            />
        </svg>
    );
}

export default Document;
