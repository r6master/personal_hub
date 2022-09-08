import React from 'react';

function Siderbar(props) {
    const { color, size, fill } = props;

    //default data
    let iconColor = '#B0B0B0';
    let iconSize = 20;
    let iconFill = 'none';

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    if (fill) {
        iconFill = fill;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M3.46666 2.53317C2.95124 2.53317 2.53332 2.95109 2.53332 3.4665V16.5332C2.53332 17.0486 2.95124 17.4665 3.46666 17.4665H16.5333C17.0487 17.4665 17.4667 17.0486 17.4667 16.5332V3.4665C17.4667 2.95109 17.0487 2.53317 16.5333 2.53317H3.46666ZM3.46666 0.666504H16.5333C18.0798 0.666504 19.3333 1.92005 19.3333 3.4665V16.5332C19.3333 18.0796 18.0798 19.3332 16.5333 19.3332H3.46666C1.9202 19.3332 0.666656 18.0796 0.666656 16.5332V3.4665C0.666656 1.92005 1.9202 0.666504 3.46666 0.666504Z"
                fill={iconColor}
            />
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M6.26666 1.59984C6.26666 1.08442 6.68458 0.666504 7.2 0.666504C7.71541 0.666504 8.13333 1.08442 8.13333 1.59984V18.3998C8.13333 18.9153 7.71541 19.3332 7.2 19.3332C6.68458 19.3332 6.26666 18.9153 6.26666 18.3998V1.59984Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default Siderbar;
