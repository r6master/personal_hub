import React from 'react';

function MarkUpX(props) {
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
            <g clip-path="url(#clip0_532_19538)">
                <g filter="url(#filter0_d_532_19538)">
                    <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M4.46252 4.46246C5.07914 3.84584 6.07887 3.84585 6.69549 4.46246L14 11.767L21.3045 4.46246C21.9211 3.84585 22.3834 4.38338 23 5C23.6166 5.61662 24.1541 6.07881 23.5375 6.69543L16.5 14L23.5375 21.3046C24.1542 21.9212 23 23 22.3834 23.6166C21.7668 24.2332 21.9212 24.1542 21.3046 23.5375L14 16.2329L6.69543 23.5375C6.07882 24.1542 5.07908 24.1542 4.46246 23.5375C3.84585 22.9209 3.84584 21.9212 4.46246 21.3046L11.767 14L4.46252 6.69543C3.8459 6.07881 3.8459 5.07908 4.46252 4.46246Z"
                        fill="url(#paint0_linear_532_19538)"
                    />
                    <path
                        d="M6.97833 4.17962C6.2055 3.40679 4.9525 3.40679 4.17968 4.17962C3.40685 4.95244 3.40685 6.20544 4.17967 6.97827L11.2014 14L4.17962 21.0217C3.40679 21.7946 3.40679 23.0476 4.17962 23.8204C4.95245 24.5932 6.20545 24.5932 6.97828 23.8204L14 16.7986L21.0217 23.8204C21.1194 23.918 21.184 23.9879 21.244 24.0526C21.2819 24.0935 21.318 24.1325 21.3593 24.1751C21.4032 24.2204 21.4561 24.2725 21.5144 24.3162C21.5736 24.3605 21.6614 24.4141 21.7765 24.4338C22.0286 24.4769 22.2136 24.3298 22.3006 24.2557C22.3776 24.1903 22.4717 24.0953 22.5769 23.9893C22.6059 23.9601 22.6357 23.93 22.6662 23.8995C22.6977 23.868 22.7312 23.8347 22.7664 23.7998C23.061 23.5073 23.472 23.0993 23.7536 22.6857C23.9111 22.4543 24.0546 22.1845 24.0992 21.9015C24.1472 21.597 24.0778 21.2811 23.8233 21.0247L17.0554 14L23.8231 6.97549C24.0124 6.78543 24.1472 6.57327 24.1932 6.33216C24.2404 6.08514 24.1845 5.86063 24.0892 5.66934C23.9973 5.48477 23.8621 5.31752 23.7263 5.1687C23.6196 5.05178 23.4975 4.93054 23.3786 4.81242C23.3463 4.78039 23.3143 4.74858 23.2828 4.71716C23.2514 4.68573 23.2196 4.6537 23.1876 4.62144C23.0695 4.50249 22.9482 4.3804 22.8313 4.2737C22.6825 4.13788 22.5152 4.00271 22.3306 3.91075C22.1393 3.81544 21.9148 3.75952 21.6678 3.80671C21.4255 3.853 21.2124 3.98885 21.0217 4.17962L14 11.2013L6.97833 4.17962Z"
                        stroke="white"
                        stroke-width="0.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </g>
            </g>
            <defs>
                <filter
                    id="filter0_d_532_19538"
                    x="-0.799988"
                    y="1.19995"
                    width="29.4103"
                    height="29.6417"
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
                    <feComposite in2="hardAlpha" operator="out" />
                    <feColorMatrix
                        type="matrix"
                        values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.8 0"
                    />
                    <feBlend
                        mode="normal"
                        in2="BackgroundImageFix"
                        result="effect1_dropShadow_532_19538"
                    />
                    <feBlend
                        mode="normal"
                        in="SourceGraphic"
                        in2="effect1_dropShadow_532_19538"
                        result="shape"
                    />
                </filter>
                <linearGradient
                    id="paint0_linear_532_19538"
                    x1="10.3158"
                    y1="3.47368"
                    x2="19.2632"
                    y2="23.4737"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stop-color="#FF3B3B" />
                    <stop offset="1" stop-color="#B50000" />
                </linearGradient>
                <clipPath id="clip0_532_19538">
                    <rect width="28" height="28" fill="white" />
                </clipPath>
            </defs>
        </svg>
    );
}

export default MarkUpX;
