import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function NoContent(props) {
    const { color, size } = props;

    //default data
    // let iconColor = ColorTypes.BLACK;
    let iconSize = 24;

    // if (color) {
    //     iconColor = color;
    // }

    if (size) {
        iconSize = size;
    }
    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M4.39648 10.8882H14.0943C14.3133 10.8882 14.4907 11.1072 14.4907 11.2847V16.5198C14.4907 16.7389 14.3133 16.9163 14.0943 16.9163H4.39648C4.17744 16.9163 4 16.6973 4 16.5198V11.2847C4 11.0656 4.17744 10.8882 4.39648 10.8882Z"
                fill="#3E7BFA"
            />
            <path
                d="M6.76402 3.79295H15.2933V3H6.36754C6.14851 3 5.97107 3.17744 5.97107 3.39648V10.4917H6.76402V3.79295Z"
                fill="#D8D8D8"
            />
            <path
                d="M19.6416 5.93563C19.6305 5.91816 16.8948 3.09217 16.8789 3.07931C16.8096 3.02776 16.7258 3.00011 16.6395 3.00011H15.6895V6.72856C15.6895 6.94738 15.8671 7.12482 16.0859 7.12504H19.7128V6.1624C19.7128 6.0812 19.6881 6.00199 19.6416 5.93562L19.6416 5.93563Z"
                fill="#D8D8D8"
            />
            <path
                d="M18.92 20.207H6.76402V17.3129H5.97107V20.6037V20.6035C5.97107 20.8226 6.14851 21 6.36754 21H19.3164H19.3162C19.4215 21.0002 19.5224 20.9586 19.597 20.8843C19.6713 20.8097 19.7129 20.7088 19.7127 20.6035V7.52153H18.9197L18.92 20.207Z"
                fill="#D8D8D8"
            />
        </svg>
    );
}

export default NoContent;
