import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function RefreshSmall(props) {
    const { color, size, fill } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconSize = 18;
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
            viewBox="0 0 18 18"
            fill={iconFill}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M4.5 5.25V7.5H6.75M13.5 12.75V10.5H11.25M12.75 7.5C12.3678 6.74707 11.7185 6.12411 10.9 5.72498C10.0815 5.32585 9.13815 5.17218 8.21204 5.28712C7.28594 5.40205 6.42726 5.77937 5.76539 6.36223L4.5 7.36396M5.25 10.5C5.63222 11.2529 6.28149 11.8759 7.09998 12.275C7.91848 12.6741 8.86185 12.8278 9.78796 12.7129C10.7141 12.5979 11.5727 12.2206 12.2346 11.6378L13.5 10.636"
                stroke={iconColor}
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default RefreshSmall;
