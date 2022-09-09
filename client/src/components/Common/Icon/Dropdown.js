import React from 'react';

function Dropdown(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#9E9EA7';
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
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M7.99996 10.0001L4.66663 6.66675H11.3333L7.99996 10.0001Z" fill="white" />
            <path
                d="M4.66663 6.66675V6.16675C4.46439 6.16675 4.28208 6.28857 4.20469 6.47541C4.1273 6.66224 4.17007 6.8773 4.31307 7.0203L4.66663 6.66675ZM7.99996 10.0001L7.64641 10.3536C7.84167 10.5489 8.15825 10.5489 8.35351 10.3536L7.99996 10.0001ZM11.3333 6.66675L11.6868 7.0203C11.8298 6.8773 11.8726 6.66224 11.7952 6.47541C11.7178 6.28857 11.5355 6.16675 11.3333 6.16675V6.66675ZM4.31307 7.0203L7.64641 10.3536L8.35351 9.64653L5.02018 6.31319L4.31307 7.0203ZM8.35351 10.3536L11.6868 7.0203L10.9797 6.31319L7.64641 9.64653L8.35351 10.3536ZM4.66663 7.16675H11.3333V6.16675H4.66663V7.16675Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default Dropdown;
