import React from 'react';

function Reply(props) {
    const { color, size, unReadColor } = props;

    //default data
    let iconColor = '#4C4C4C';
    let iconSize = 20;
    let iconUnReadColor = null;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    if (unReadColor) {
        iconUnReadColor = unReadColor;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 20 21"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M7.55 15.8625H7.2C4.4 15.8625 3 15.1645 3 11.675V8.18548C3 5.39386 4.4 3.99805 7.2 3.99805H12.8C15.6 3.99805 17 5.39386 17 8.18548V11.675C17 14.4666 15.6 15.8625 12.8 15.8625H12.45C12.233 15.8625 12.023 15.9671 11.89 16.1416L10.84 17.5374C10.378 18.1516 9.622 18.1516 9.16 17.5374L8.11 16.1416C7.998 15.9881 7.739 15.8625 7.55 15.8625Z"
                stroke={iconColor}
                strokeWidth="1.5"
                strokeMiterlimit="10"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M7 7.99805H13M7 11.998H10.6"
                stroke={iconColor}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {iconUnReadColor ?
                <circle cx="15.5" cy="5.49805" r="3" fill={iconUnReadColor} stroke="white" />
                : null
            }
        </svg>
    );
}

export default Reply;
