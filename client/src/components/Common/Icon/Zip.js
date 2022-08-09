import React from 'react';

function Pdf(props) {
    const { size } = props;

    //default data
    let iconSize = 16;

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
            <rect x="2" y="2" width="12" height="12" rx="2" fill="white" />
            <path
                d="M12.6404 2H3.18231C2.53202 2 2 2.53202 2 3.18229V12.6995C2 13.4089 2.5911 14 3.30047 14H12.6995C13.4089 14 14 13.4089 14 12.6995V3.3006C13.9409 2.53207 13.4089 2.00005 12.6404 2.00005L12.6404 2ZM9.86223 7.14282H8.20708V8.79795H9.86223V10.4531H8.20708L8.20699 12.1083H6.55184V10.4532H8.20699V8.79805H6.55184V7.14292H8.20699V5.48769H6.55184V3.89165H8.20699V5.54677H9.86213C9.86223 5.54677 9.86223 7.14282 9.86223 7.14282Z"
                fill="#9F9F9F"
            />
        </svg>
    );
}

export default Pdf;
