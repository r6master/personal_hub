import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Camera(props) {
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
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M12.0272 15.3164C10.5938 15.3164 9.43213 14.1547 9.43213 12.7214C9.43213 11.288 10.5938 10.1265 12.0272 10.1265C13.4602 10.1265 14.6223 11.288 14.6223 12.7214C14.6223 14.1547 13.4602 15.3164 12.0272 15.3164Z"
                fill={iconColor}
            />
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M19.6463 6.62093H16.0141C16.0141 6.62093 15.976 6.5481 15.976 5.70332C15.976 4.85857 15.2917 4.17383 14.4465 4.17383L9.55354 4.1743C8.70831 4.1743 8.02404 4.85884 8.02404 5.70347C8.02404 6.54822 8.06187 6.62108 8.06187 6.62108L4.35366 6.62092C3.67832 6.62092 3.13037 7.16919 3.13037 7.84422V17.6313C3.13037 18.3066 3.67848 18.8546 4.35366 18.8546H19.6462C20.3216 18.8546 20.8695 18.3065 20.8695 17.6313V7.84422C20.8695 7.16919 20.3214 6.62092 19.6462 6.62092L19.6463 6.62093ZM12.0275 16.3916C10.0003 16.3916 8.3571 14.7483 8.3571 12.7212C8.3571 10.6941 10.0003 9.05115 12.0275 9.05115C14.0541 9.05115 15.6978 10.6942 15.6978 12.7212C15.6978 14.7483 14.0541 16.3916 12.0275 16.3916Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default Camera;
