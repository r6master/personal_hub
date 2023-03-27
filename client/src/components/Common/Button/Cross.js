import * as React from 'react';
import { IconButton } from '@mui/material';
import * as ColorTypes from '../Style/ColorType';
import CrossIcon from '../Icon/Cross';

const Cross = props => {
    const { onClick, size, color } = props;

    let buttonSize = 24;
    let buttonColor = ColorTypes.GRAY;

    if (size) {
        buttonSize = size;
    }

    if (color) {
        buttonColor = color;
    }

    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton
            onClick={handleClick}
            component="span"
            sx={{ width: buttonSize, height: buttonSize, padding: '0' }}
        >
            <CrossIcon color={buttonColor} size={buttonSize} />
        </IconButton>
    );
};

export default Cross;
