import React from 'react';

function UsersMore(props) {
    const { color, size } = props;

    //default data
    let iconColor = 'black';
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
            viewBox="0 0 16 17"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M12.0003 13.1663V12.4997C12.0003 11.0269 10.8064 9.83301 9.33366 9.83301H6.66699C5.19423 9.83301 4.00033 11.0269 4.00033 12.4997V13.1663M15.3337 13.1663V12.4997C15.3337 11.0269 14.1398 9.83301 12.667 9.83301H12.3337M0.666992 13.1663V12.4997C0.666992 11.0269 1.8609 9.83301 3.33366 9.83301H3.66699M11.3337 7.83301C12.4382 7.83301 13.3337 6.93758 13.3337 5.83301C13.3337 4.72844 12.4382 3.83301 11.3337 3.83301M4.66699 7.83301C3.56242 7.83301 2.66699 6.93758 2.66699 5.83301C2.66699 4.72844 3.56242 3.83301 4.66699 3.83301M10.0003 5.83301C10.0003 6.93758 9.10489 7.83301 8.00033 7.83301C6.89576 7.83301 6.00033 6.93758 6.00033 5.83301C6.00033 4.72844 6.89576 3.83301 8.00033 3.83301C9.10489 3.83301 10.0003 4.72844 10.0003 5.83301Z" stroke={iconColor} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export default UsersMore;
