import React from 'react';

function Next(props) {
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
                d="M5 6l.386-.643A.75.75 0 004.25 6H5zm0 12h-.75a.75.75 0 001.136.643L5 18zm10-6l.386.643a.75.75 0 000-1.286L15 12zm4.75-6a.75.75 0 00-1.5 0h1.5zm-1.5 12a.75.75 0 001.5 0h-1.5zm-12.5 0V6h-1.5v12h1.5zm8.864-6.643l-10 6 .772 1.286 10-6-.772-1.286zm-10-4.714l10 6 .772-1.286-10-6-.772 1.286zM18.25 6v12h1.5V6h-1.5z"
            />
        </svg>
    );
}

export default Next;
