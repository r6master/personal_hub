import * as React from 'react';
import { IconButton } from '@mui/material';
import TrashIcon from '../Icon/Trash2';

const Trash = props => {
    const { size, color, onClick } = props;

    let iconSize = 24;
    let iconColor = '#3E7BFA';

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
