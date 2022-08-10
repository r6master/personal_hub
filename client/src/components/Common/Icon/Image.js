import React from 'react';

function Image(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#EC3F3F';
    let iconSize = 12;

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
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10.6404 0H1.18231C0.532023 0 0 0.532016 0 1.18229V10.6995C0 11.4089 0.591103 12 1.30047 12H10.6995C11.4089 12 12 11.4089 12 10.6995V1.3006C11.9409 0.532067 11.4089 5.06404e-05 10.6404 5.06404e-05L10.6404 0ZM1.89167 8.63057L3.84242 5.4975L4.61086 6.73887L6.62069 4.07879L10.0492 8.68959L1.89167 8.63057Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default Image;
