import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Attachment(props) {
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
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M20 10.97l-8.037 7.58A5.415 5.415 0 018.25 20a5.415 5.415 0 01-3.712-1.45C3.553 17.62 3 16.362 3 15.048c0-1.313.553-2.572 1.538-3.501l8.037-7.58A3.61 3.61 0 0115.05 3a3.61 3.61 0 012.475.967A3.209 3.209 0 0118.55 6.3c0 .876-.369 1.715-1.025 2.334l-8.046 7.58c-.328.31-.773.484-1.237.484-.465 0-.91-.174-1.238-.484a1.604 1.604 0 01-.513-1.167c0-.437.185-.857.513-1.167l7.425-6.994"
            />
        </svg>
    );
}

export default Attachment;
