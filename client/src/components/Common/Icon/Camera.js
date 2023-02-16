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
            viewBox={`0 0 ${iconSize} ${iconSize}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M10 13.3327C11.3807 13.3327 12.5 12.2134 12.5 10.8327C12.5 9.45197 11.3807 8.33268 10 8.33268C8.61929 8.33268 7.5 9.45197 7.5 10.8327C7.5 12.2134 8.61929 13.3327 10 13.3327Z" stroke={iconColor} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M2.5 7.49935C2.5 6.57887 3.24619 5.83268 4.16667 5.83268H6.25C6.71024 5.83268 7.08333 5.45959 7.08333 4.99935C7.08333 4.53911 7.45643 4.16602 7.91667 4.16602H12.0833C12.5436 4.16602 12.9167 4.53911 12.9167 4.99935C12.9167 5.45959 13.2898 5.83268 13.75 5.83268H15.8333C16.7538 5.83268 17.5 6.57887 17.5 7.49935V14.166C17.5 15.0865 16.7538 15.8327 15.8333 15.8327H4.16667C3.24619 15.8327 2.5 15.0865 2.5 14.166V7.49935Z" stroke={iconColor} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
    );
}

export default Camera;
