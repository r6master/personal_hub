import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function File(props) {
    const { frameColor, color, size } = props;

    //default data
    let iconColor = ColorTypes.MAINBLUE;
    let iconFrameColor = ColorTypes.ICON_BORDER_GRAY;

    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (frameColor) {
        iconFrameColor = frameColor;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 60 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10.9912 27.2207H35.2357C35.7833 27.2207 36.2269 27.7683 36.2269 28.2119V41.2998C36.2269 41.8474 35.7833 42.291 35.2357 42.291H10.9912C10.4436 42.291 10 41.7434 10 41.2998V28.2119C10 27.6643 10.4436 27.2207 10.9912 27.2207Z"
                fill={iconColor}
            />
            <path
                d="M16.9101 9.48238H38.2334V7.5H15.9189C15.3713 7.5 14.9277 7.9436 14.9277 8.49119V26.2292H16.9101V9.48238Z"
                fill={iconFrameColor}
            />
            <path
                d="M49.1039 14.8388C49.0762 14.7951 42.2369 7.73015 42.1971 7.69801C42.024 7.56913 41.8144 7.5 41.5987 7.5H39.2236V16.8211C39.2236 17.3682 39.6678 17.8118 40.2148 17.8123H49.2821V15.4057C49.2821 15.2027 49.2201 15.0047 49.104 14.8388L49.1039 14.8388Z"
                fill={iconFrameColor}
            />
            <path
                d="M47.3 50.5175H16.9101V43.2821H14.9277V51.5093V51.5087C14.9277 52.0563 15.3713 52.4999 15.9189 52.4999H48.2912H48.2906C48.5539 52.5004 48.8061 52.3965 48.9925 52.2106C49.1784 52.0242 49.2823 51.772 49.2818 51.5087V18.8037H47.2994L47.3 50.5175Z"
                fill={iconFrameColor}
            />
        </svg>
    );
}

export default File;
