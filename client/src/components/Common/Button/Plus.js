import { IconButton } from '@mui/material';
import React from 'react';
import PlusIcon from '../Icon/Plus';
import * as ColorTypes from '../Style/ColorType';
function Plus(props) {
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
        <IconButton onClick={handleClick} component="span">
            <PlusIcon color={buttonColor} size={buttonSize} />
        </IconButton>
    );
}

export default Plus;
