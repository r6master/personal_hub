import React from 'react';

function TreeCheck(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#3E7BFA';
    let iconSize = 18;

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
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="2" y="0.802734" width={iconSize} height={iconSize} rx="4" fill={iconColor} />
            <g filter="url(#filter0_dd_1191_39447)">
                <path
                    d="M5.2739 8.05989C5.75123 7.5115 6.59667 7.49215 7.09858 8.01814L8.89434 9.90003C8.90157 9.90761 8.91367 9.90763 8.92092 9.90006L13.4514 5.17774C13.9066 4.70331 14.6666 4.70803 15.1159 5.18808C15.5377 5.63889 15.5268 6.34283 15.0912 6.78037L8.98992 12.9085C8.94386 12.9548 8.86957 12.9566 8.82123 12.9127L5.37536 9.78482C4.87786 9.33322 4.83277 8.5667 5.2739 8.05989Z"
                    fill="white"
                />
            </g>
            <defs>
                <filter
                    id="filter0_dd_1191_39447"
                    x="0.970459"
                    y="2.8252"
                    width="18.4548"
                    height="16.1191"
                    filterUnits="userSpaceOnUse"
                    colorInterpolationFilters="sRGB"
                >
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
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
                        result="effect1_dropShadow_1191_39447"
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
                        in2="effect1_dropShadow_1191_39447"
                        result="effect2_dropShadow_1191_39447"
                    />
                    <feBlend
                        mode="normal"
                        in="SourceGraphic"
                        in2="effect2_dropShadow_1191_39447"
                        result="shape"
                    />
                </filter>
            </defs>
        </svg>
    );
}

export default TreeCheck;
