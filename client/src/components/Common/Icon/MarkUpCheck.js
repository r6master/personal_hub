import React from 'react';

function MarkUpCheck(props) {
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
            <g filter="url(#filter0_d_532_19530)">
                <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M23 9.49832L12.8983 21.043C12.5381 21.4547 12.0177 21.6908 11.4707 21.6908C10.9237 21.6908 10.4033 21.4547 10.0431 21.043L5 15.2795L7.8552 12.7812L11.4707 16.9132L20.1448 7L23 9.49832Z"
                    fill="url(#paint0_linear_532_19530)"
                />
                <path
                    d="M23.3763 9.82757C23.5581 9.61975 23.5371 9.30387 23.3293 9.12203L20.474 6.62371C20.3742 6.53639 20.2438 6.49229 20.1115 6.50111C19.9792 6.50993 19.8558 6.57095 19.7685 6.67075L11.4707 16.1539L8.23149 12.4519C8.14417 12.3521 8.02077 12.2911 7.88846 12.2823C7.75614 12.2735 7.62575 12.3176 7.52595 12.4049L4.67075 14.9032C4.46293 15.0851 4.44187 15.401 4.62371 15.6088L9.66685 21.3723C10.122 21.8925 10.7795 22.1908 11.4707 22.1908C12.1619 22.1908 12.8195 21.8925 13.2746 21.3723L23.3763 9.82757Z"
                    stroke="white"
                    stroke-linecap="square"
                    stroke-linejoin="round"
                />
            </g>
            <defs>
                <filter
                    id="filter0_d_532_19530"
                    x="0"
                    y="4"
                    width="28"
                    height="24.6908"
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
                        result="effect1_dropShadow_532_19530"
                    />
                    <feBlend
                        mode="normal"
                        in="SourceGraphic"
                        in2="effect1_dropShadow_532_19530"
                        result="shape"
                    />
                </filter>
                <linearGradient
                    id="paint0_linear_532_19530"
                    x1="12"
                    y1="12"
                    x2="16.5"
                    y2="16.5"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stop-color="#159700" />
                    <stop offset="1" stop-color="#1FDE00" />
                </linearGradient>
            </defs>
        </svg>
    );
}

export default MarkUpCheck;
