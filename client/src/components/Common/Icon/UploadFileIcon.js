import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function UploadFileIcon(props) {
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
            <path d="M5 3.5V2.9C4.66863 2.9 4.4 3.16863 4.4 3.5H5ZM19 21.5V22.1C19.3314 22.1 19.6 21.8314 19.6 21.5H19ZM5 21.5H4.4C4.4 21.8314 4.66863 22.1 5 22.1V21.5ZM14 3.5L14.4243 3.07574C14.3117 2.96321 14.1591 2.9 14 2.9V3.5ZM19 8.5H19.6C19.6 8.34087 19.5368 8.18826 19.4243 8.07574L19 8.5ZM12.6 11.5C12.6 11.1686 12.3314 10.9 12 10.9C11.6686 10.9 11.4 11.1686 11.4 11.5H12.6ZM11.4 17.5C11.4 17.8314 11.6686 18.1 12 18.1C12.3314 18.1 12.6 17.8314 12.6 17.5H11.4ZM9 13.9C8.66863 13.9 8.4 14.1686 8.4 14.5C8.4 14.8314 8.66863 15.1 9 15.1V13.9ZM15 15.1C15.3314 15.1 15.6 14.8314 15.6 14.5C15.6 14.1686 15.3314 13.9 15 13.9V15.1ZM19 20.9H5V22.1H19V20.9ZM5.6 21.5V3.5H4.4V21.5H5.6ZM5 4.1H14V2.9H5V4.1ZM18.4 8.5V21.5H19.6V8.5H18.4ZM13.5757 3.92426L18.5757 8.92426L19.4243 8.07574L14.4243 3.07574L13.5757 3.92426ZM12.4 3.5V7.5H13.6V3.5H12.4ZM15 10.1H19V8.9H15V10.1ZM12.4 7.5C12.4 8.93594 13.5641 10.1 15 10.1V8.9C14.2268 8.9 13.6 8.2732 13.6 7.5H12.4ZM11.4 11.5V17.5H12.6V11.5H11.4ZM9 15.1H15V13.9H9V15.1Z" fill={iconColor} />
        </svg>
    );
}

export default UploadFileIcon;
