import React from 'react';

function Previous(props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                fill={props.color}
                d="M19 18l-.386.643A.75.75 0 0019.75 18H19zm0-12h.75a.75.75 0 00-1.136-.643L19 6zM9 12l-.386-.643a.75.75 0 000 1.286L9 12zm-4.75 6a.75.75 0 001.5 0h-1.5zm1.5-12a.75.75 0 00-1.5 0h1.5zm12.5 0v12h1.5V6h-1.5zm-8.864 6.643l10-6-.772-1.286-10 6 .772 1.286zm10 4.714l-10-6-.772 1.286 10 6 .772-1.286zM5.75 18V6h-1.5v12h1.5z"
            />
        </svg>
    );
}

export default Previous;
