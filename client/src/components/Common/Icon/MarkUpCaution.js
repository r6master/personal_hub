import React from 'react';

function MarkUpCaution(props) {
    const { size } = props;

    //default data
    let iconSize = 32;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M17.537 5.44935C16.8466 4.27893 15.1535 4.27893 14.463 5.44935L3.6788 23.7308C2.97707 24.9203 3.83466 26.4219 5.21579 26.4219H26.7842C28.1654 26.4219 29.023 24.9203 28.3212 23.7307L17.537 5.44935ZM16.5514 19.6909L17.1429 14.3384V11.4287H14.8572V14.3384L15.4633 19.6909H16.5514ZM17.0845 22.8573V20.6089H14.9083V22.8573H17.0845Z"
                fill="white"
            />
        </svg>
    );
}

export default MarkUpCaution;
