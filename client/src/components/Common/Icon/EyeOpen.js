import React from 'react';

function EyeOpen(props) {
    return (
        <div>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="none"
                viewBox="0 0 24 24"
            >
                <path
                    stroke={props.color}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M2 12s3.636-7 10-7 10 7 10 7-3.636 7-10 7-10-7-10-7z"
                />
                <path
                    stroke={props.color}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M12 15a3 3 0 100-6 3 3 0 000 6z"
                />
            </svg>
        </div>
    );
}

export default EyeOpen;
