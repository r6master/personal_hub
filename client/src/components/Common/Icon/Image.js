import React from 'react';

function Image(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#EC3F3F';
    let iconSize = 16;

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
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="2" y="2" width="12" height="12" rx="2" fill="white" />
            <path
                d="M12.6404 2H3.18231C2.53202 2 2 2.53202 2 3.18229V12.6995C2 13.4089 2.5911 14 3.30047 14H12.6995C13.4089 14 14 13.4089 14 12.6995V3.3006C13.9409 2.53207 13.4089 2.00005 12.6404 2.00005L12.6404 2ZM3.89167 10.6306L5.84242 7.4975L6.61086 8.73887L8.62069 6.07879L12.0492 10.6896L3.89167 10.6306Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default Image;
