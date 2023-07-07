import * as React from 'react';
const ContentInactive = props => {
    const { size, color } = props;

    //default data
    let iconColor = 'black';
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13.4999 7.31334V13.1667C13.4999 14.5 13.1666 15.1667 11.4999 15.1667H5.49992C3.83325 15.1667 3.49992 14.5 3.49992 13.1667V7.31334M7.28659 9.83334H9.71325M3.83325 1.83334H13.1666C14.4999 1.83334 15.1666 2.50001 15.1666 3.83334V5.16668C15.1666 6.50001 14.4999 7.16668 13.1666 7.16668H3.83325C2.49992 7.16668 1.83325 6.50001 1.83325 5.16668V3.83334C1.83325 2.50001 2.49992 1.83334 3.83325 1.83334Z" stroke={iconColor} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
};

export default ContentInactive;
