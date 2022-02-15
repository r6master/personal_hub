import * as React from 'react';
import { IconButton } from '@mui/material';
import TrashIcon from '../Icon/Trash2';
import * as ColorTypes from '../Style/ColorType';

const Trash = props => {
    const { size, color, onClick } = props;

    let iconSize = 24;
    let iconColor = ColorTypes.MAINBLUE;

    if (size) {
        iconSize = size;
    }

    if (color) {
        iconColor = color;
    }

    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton onClick={handleClick} component="span">
            <TrashIcon size={iconSize} color={iconColor} />
        </IconButton>
    );
};

export default Trash;
