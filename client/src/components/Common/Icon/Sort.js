import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Sort(props) {
    const { upColor, downColor, size, fill } = props;

    //default data
    let upArrowColor = ColorTypes.BLACK;
    let downArrowColor = ColorTypes.BLACK;
    let iconSize = 24;
    let iconFill = 'none';

    if (upColor) {
        upArrowColor = upColor;
    }

    if (downColor) {
        downArrowColor = downColor;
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
            viewBox="0 0 24 24"
            fill={iconFill}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M12.2538 7.91692C12.4392 7.73153 12.5235 7.49559 12.5235 7.25965C12.5235 7.02371 12.4392 6.78776 12.2538 6.60238L8.91692 3.26548C8.56294 2.91151 7.97318 2.91151 7.60238 3.26548L4.26548 6.61923C3.91151 6.97321 3.91151 7.56297 4.26548 7.93377C4.61945 8.28774 5.20922 8.28774 5.58002 7.93377L7.34962 6.16417V16.7984C7.34962 17.3041 7.77094 17.7254 8.27656 17.7254C8.78218 17.7254 9.20351 17.3041 9.20351 16.7984L9.20339 6.16417L10.973 7.93377C11.31 8.28774 11.8999 8.28774 12.2538 7.91696L12.2538 7.91692Z"
                fill={upArrowColor}
                stroke='#ffffff'
            />
            <path
                d="M19.7983 16.8045C19.4444 16.4506 18.8546 16.4506 18.4838 16.8045L16.7311 18.5573V7.92304C16.7311 7.41742 16.3098 6.99609 15.8042 6.99609C15.2986 6.99609 14.8772 7.41742 14.8772 7.92304V18.5573L13.1076 16.8046C12.7537 16.4507 12.1639 16.4507 11.7931 16.8046C11.6077 16.99 11.5234 17.226 11.5234 17.4619C11.5234 17.6979 11.6077 17.9338 11.7931 18.1192L15.13 21.4561C15.484 21.8101 16.0738 21.8101 16.4446 21.4561L19.7815 18.1192C20.1523 17.7484 20.1523 17.1586 19.7984 16.8046L19.7983 16.8045Z"
                fill={downArrowColor}
                stroke='#ffffff'
            />
        </svg>
    );
}

export default Sort;
