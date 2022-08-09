import React from 'react';

function Pdf(props) {
    const { size } = props;

    //default data
    let iconSize = 12;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10.6404 0H1.18231C0.532023 0 0 0.532016 0 1.18229V10.6995C0 11.4089 0.591103 12 1.30047 12H10.6995C11.4089 12 12 11.4089 12 10.6995V1.3006C11.9409 0.532067 11.4089 5.06404e-05 10.6404 5.06404e-05L10.6404 0ZM7.86223 5.14282H6.20708V6.79795H7.86223V8.45307H6.20708L6.20699 10.1083H4.55184V8.45318H6.20699V6.79805H4.55184V5.14292H6.20699V3.48769H4.55184V1.89165H6.20699V3.54677H7.86213C7.86223 3.54677 7.86223 5.14282 7.86223 5.14282Z"
                fill="#9F9F9F"
            />
        </svg>
    );
}

export default Pdf;
