import React from 'react';

function Highlighter(props) {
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
                d="M6.995 16.127h9.695V22H18v-6.528a.655.655 0 00-.066-.284l-2.62-5.48V6.933a.654.654 0 00-.458-.61V2.654A.655.655 0 0014.2 2h-.175L9.31 3.354a.655.655 0 00-.48.633v2.336a.656.656 0 00-.459.611v2.773l-2.62 5.48a.655.655 0 00-.066.285V22h1.31v-5.873zm2.686-8.538h4.323v1.616H9.681V7.59z"
            />
        </svg>
    );
}

export default Highlighter;
