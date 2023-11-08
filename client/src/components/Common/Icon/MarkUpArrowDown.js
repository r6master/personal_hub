import React from 'react';

function MarkUpArrowDown(props) {
    const { size,color } = props;

    //default data
    let iconSize = 32;
    let iconColor = 'black';
    if (size) {
        iconSize = size;
    }

    if (color) {
        iconColor = color;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <ellipse opacity="0.5" cx="16" cy="27.5" rx="7" ry="2.5" fill={iconColor} />
            <path
                d="M14.679 21.3721C13.4783 21.3721 12.5506 20.3898 12.6325 19.1891L13.4237 7.18298C13.5055 5.98232 14.5425 5 15.7431 5C16.9438 5 17.9807 5.98232 18.0626 7.18298L18.8538 19.1891C18.9357 20.3898 18.008 21.3721 16.8073 21.3721H14.679Z"
                fill={iconColor}
            />
            <path
                d="M23.4107 18.0977C24.6113 18.0977 24.9115 18.7798 24.0382 19.6531L17.3257 26.3656C16.4799 27.2114 15.0881 27.2114 14.2423 26.3656L7.50248 19.6531C6.62921 18.7798 6.92937 18.0977 8.13003 18.0977H23.4107Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default MarkUpArrowDown;
