import * as React from 'react';
import { IconButton } from '@mui/material';
import EyeClosed from '../Icon/EyeClosed';
import EyeOpen from '../Icon/EyeOpen';

const PasswordEye = props => {
    const { onClick, size, openColor, closeColor, isShow, value } = props;

    const handleClick = () => {
        onClick();
    };

    let iconSize = 24;
    let openEyeColor = '#000000';
    let closeEyeColor = '#7F7F7F';

    if (size) {
        iconSize = size
    }

    if (openColor) {
        openEyeColor = openColor;
    }

    if (closeColor) {
        closeEyeColor = closeColor;
    }

    return (
        <IconButton onClick={handleClick} variant="text" disableRipple={true} sx={{ padding: 0, visibility: value.length > 0 ? 'visible' : 'hidden' }}>
            <div style={{ width: iconSize, height: iconSize }}>
                {isShow ?
                    <EyeOpen color={openEyeColor} size={iconSize} />
                    : <EyeClosed color={closeEyeColor} size={iconSize} />
                }
            </div>
        </IconButton>
    );
};

export default PasswordEye;
