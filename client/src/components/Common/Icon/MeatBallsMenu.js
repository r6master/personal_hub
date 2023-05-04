import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function MeatBallsMenu(props) {
    const { color, width, height } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconWidth = 20;
    let iconHeight = 8;

    if (color) {
        iconColor = color;
    }

    if (width) {
        iconWidth = width;
    }
    if (height) {
        iconHeight = height;
    }

    return (
        <svg
            width={iconWidth}
            height={iconHeight}
            viewBox="0 0 20 8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M4.16667 2.33398C3.24619 2.33398 2.5 3.08018 2.5 4.00065C2.5 4.92113 3.24619 5.66732 4.16667 5.66732C5.08714 5.66732 5.83333 4.92113 5.83333 4.00065C5.83333 3.08018 5.08714 2.33398 4.16667 2.33398Z"
                fill={iconColor}
            />
            <path
                d="M8.33333 4.00065C8.33333 3.08018 9.07953 2.33398 10 2.33398C10.9205 2.33398 11.6667 3.08018 11.6667 4.00065C11.6667 4.92113 10.9205 5.66732 10 5.66732C9.07953 5.66732 8.33333 4.92113 8.33333 4.00065Z"
                fill={iconColor}
            />
            <path
                d="M14.1667 4.00065C14.1667 3.08018 14.9129 2.33398 15.8333 2.33398C16.7538 2.33398 17.5 3.08018 17.5 4.00065C17.5 4.92113 16.7538 5.66732 15.8333 5.66732C14.9129 5.66732 14.1667 4.92113 14.1667 4.00065Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default MeatBallsMenu;
