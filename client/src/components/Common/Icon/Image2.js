import React from 'react';

function Image2(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#EC3F3F';
    let iconSize = 16;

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
            viewBox="0 0 33 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M5.83325 23.9997L10.6143 19.2186C11.6557 18.1772 13.3441 18.1772 14.3855 19.2186L14.6143 19.4474C15.6557 20.4888 17.3441 20.4888 18.3855 19.4474L21.281 16.552C22.3224 15.5106 24.0108 15.5106 25.0522 16.552L27.1666 18.6663M7.16659 26.6663H25.8333C26.5696 26.6663 27.1666 26.0694 27.1666 25.333V6.66634C27.1666 5.92996 26.5696 5.33301 25.8333 5.33301H7.16659C6.43021 5.33301 5.83325 5.92996 5.83325 6.66634V25.333C5.83325 26.0694 6.43021 26.6663 7.16659 26.6663ZM14.7546 11.7943C14.7546 13.153 13.6519 14.2557 12.2933 14.2557C10.9359 14.2557 9.83325 13.153 9.83325 11.7943C9.83325 10.4357 10.9359 9.33301 12.2933 9.33301C13.6519 9.33301 14.7546 10.4357 14.7546 11.7943Z"
                stroke="white"
                stroke-width="1.5"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Image2;
