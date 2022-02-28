import React from 'react';

function MarkUpCaution(props) {
    const { size } = props;

    //default data
    let iconSize = 24;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M15.7755 4.51405C14.9779 3.16199 13.0221 3.16198 12.2245 4.51405L2.78828 20.5103C1.97764 21.8845 2.96832 23.6191 4.5638 23.6191H23.4362C25.0317 23.6191 26.0224 21.8845 25.2117 20.5103L15.7755 4.51405Z"
                fill="url(#paint0_linear_348_6989)"
                stroke="white"
            />
            <path
                d="M15 12.5459L14.4824 17.2294H13.5304L13 12.5459V10H15V12.5459ZM14.9489 18.0327V20H13.0447V18.0327H14.9489Z"
                fill="#282828"
            />
            <defs>
                <linearGradient
                    id="paint0_linear_348_6989"
                    x1="13.3145"
                    y1="12.3367"
                    x2="7.22905"
                    y2="22.7438"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stop-color="#FFE604" />
                    <stop offset="1" stop-color="#CAB600" />
                </linearGradient>
            </defs>
        </svg>
    );
}

export default MarkUpCaution;
