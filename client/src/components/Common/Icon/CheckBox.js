import React from 'react';

function EmptyCheckBox(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#3E7BFA';
    let iconSize = 24;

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
            viewBox="0 0 20 19"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="2.5" y="0.5" width="15" height="15" rx="3.5" fill="#3E7BFA" />
            <rect x="2" width="16" height="16" rx="4" fill="#3E7BFA" />
            <g filter="url(#filter0_dd_3941_117346)">
                <path
                    d="M5.2739 7.25715C5.75123 6.70876 6.59667 6.68942 7.09858 7.2154L8.89434 9.09729C8.90157 9.10488 8.91367 9.10489 8.92092 9.09733L13.4514 4.375C13.9066 3.90057 14.6666 3.90529 15.1159 4.38534V4.38534C15.5377 4.83616 15.5268 5.5401 15.0912 5.97764L8.98992 12.1058C8.94386 12.152 8.86957 12.1539 8.82123 12.11L5.37536 8.98209C4.87786 8.53048 4.83277 7.76397 5.2739 7.25715V7.25715Z"
                    fill="white"
                />
            </g>
            <rect x="2.5" y="0.5" width="15" height="15" rx="3.5" stroke="#3E7BFA" />
            <defs>
                <filter
                    id="filter0_dd_3941_117346"
                    x="0.970459"
                    y="2.02246"
                    width="18.4548"
                    height="16.1191"
                    filterUnits="userSpaceOnUse"
                    color-interpolation-filters="sRGB"
                >
                    <feFlood flood-opacity="0" result="BackgroundImageFix" />
                    <feColorMatrix
                        in="SourceAlpha"
                        type="matrix"
                        values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                        result="hardAlpha"
                    />
                    <feOffset dy="2" />
                    <feGaussianBlur stdDeviation="2" />
                    <feColorMatrix
                        type="matrix"
                        values="0 0 0 0 0.376471 0 0 0 0 0.380392 0 0 0 0 0.439216 0 0 0 0.2 0"
                    />
                    <feBlend
                        mode="normal"
                        in2="BackgroundImageFix"
                        result="effect1_dropShadow_3941_117346"
                    />
                    <feColorMatrix
                        in="SourceAlpha"
                        type="matrix"
                        values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                        result="hardAlpha"
                    />
                    <feOffset dy="1" />
                    <feGaussianBlur stdDeviation="1" />
                    <feColorMatrix
                        type="matrix"
                        values="0 0 0 0 0.156863 0 0 0 0 0.160784 0 0 0 0 0.239216 0 0 0 0.4 0"
                    />
                    <feBlend
                        mode="normal"
                        in2="effect1_dropShadow_3941_117346"
                        result="effect2_dropShadow_3941_117346"
                    />
                    <feBlend
                        mode="normal"
                        in="SourceGraphic"
                        in2="effect2_dropShadow_3941_117346"
                        result="shape"
                    />
                </filter>
            </defs>
        </svg>
    );
}

export default EmptyCheckBox;
