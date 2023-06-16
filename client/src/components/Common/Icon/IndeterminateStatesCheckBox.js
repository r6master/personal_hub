import React from 'react';

function IndeterminateStatesCheckBox(props) {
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
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="1" y="1" width="16" height="16" rx="4" fill="#3E7BFA" />
            <g filter="url(#filter0_dd_3941_117341)">
                <rect x="4" y="7.75" width="10" height="2.5" rx="1" fill="white" />
            </g>
            <rect x="1" y="1" width="16" height="16" rx="4" stroke="#3E7BFA" />
            <defs>
                <filter
                    id="filter0_dd_3941_117341"
                    x="0"
                    y="5.75"
                    width="18"
                    height="10.5"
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
                        result="effect1_dropShadow_3941_117341"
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
                        in2="effect1_dropShadow_3941_117341"
                        result="effect2_dropShadow_3941_117341"
                    />
                    <feBlend
                        mode="normal"
                        in="SourceGraphic"
                        in2="effect2_dropShadow_3941_117341"
                        result="shape"
                    />
                </filter>
            </defs>
        </svg>
    );
}

export default IndeterminateStatesCheckBox;
