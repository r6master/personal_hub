import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function LockRound(props) {
    const { bgColor, color, size, fill } = props;

    //default data
    let BGColor = ColorTypes.WHITE;
    let iconColor = ColorTypes.BLACK;
    let iconSize = 24;
    let iconFill = 'none';

    if (bgColor) {
        BGColor = bgColor;
    }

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
            viewBox="0 0 28 28"
            fill={iconFill}
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="14" cy="14" r="14" fill={BGColor} />
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M10.5518 9.68782V9.70938C10.5518 10.0719 10.2645 10.3601 9.92191 10.4579C8.81318 10.7743 8 11.8114 8 13.0419V17.0668C8 18.5487 9.17929 19.75 10.6341 19.75H17.2196C18.6743 19.75 19.8537 18.5487 19.8537 17.0668V13.0419C19.8537 11.8114 19.0405 10.7743 17.9317 10.4579C17.5891 10.36 17.3018 10.0719 17.3018 9.70938V9.68782C17.3018 7.78914 15.7909 6.25 13.9269 6.25C12.063 6.25 10.5521 7.7892 10.5521 9.68782H10.5518ZM13.9267 7.75927C12.8811 7.75927 12.0335 8.62275 12.0335 9.68782C12.0335 10.0583 12.3283 10.3587 12.692 10.3587H15.1615C15.5252 10.3587 15.82 10.0583 15.82 9.68782C15.82 8.62275 14.9723 7.75927 13.9267 7.75927ZM13.9267 17.0668C15.0178 17.0668 15.9023 16.1658 15.9023 15.0544C15.9023 13.9429 15.0178 13.0419 13.9267 13.0419C12.8356 13.0419 11.9511 13.9429 11.9511 15.0544C11.9511 16.1658 12.8356 17.0668 13.9267 17.0668Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default LockRound;
