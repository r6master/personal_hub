import * as React from 'react';
import * as ColorTypes from '../Style/ColorType';

const Chat = props => {
    const { color, size } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 34 34"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10.7502 16.3056H10.7641M16.3058 16.3056H16.3197M21.8614 16.3056H21.8752M4.50028 16.3057C4.4955 18.1388 4.9238 19.9472 5.75028 21.5835C6.73024 23.5442 8.23674 25.1934 10.101 26.3463C11.9654 27.4993 14.1138 28.1104 16.3058 28.1112C18.139 28.116 19.9473 27.6877 21.5836 26.8612L29.5003 29.5001L26.8614 21.5835C27.6879 19.9472 28.1162 18.1388 28.1114 16.3057C28.1105 14.1137 27.4994 11.9652 26.3465 10.1009C25.1936 8.23657 23.5444 6.73007 21.5836 5.75012C19.9473 4.92363 18.139 4.49534 16.3058 4.50012H15.6114C12.7165 4.65983 9.98217 5.88173 7.93203 7.93186C5.8819 9.982 4.65999 12.7163 4.50028 15.6112V16.3057Z"
                stroke={iconColor}
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
};

export default Chat;
