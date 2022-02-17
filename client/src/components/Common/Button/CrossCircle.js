import * as React from 'react';
import { IconButton } from '@mui/material';
import * as ColorTypes from '../Style/ColorType';
import CrossIcon from '../Icon/CrossCircle';

const CrossCircle = props => {
    const { onClick, size, color } = props;

    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton onClick={handleClick} component="span">
            <CrossIcon color={color} size={size} />
        </IconButton>
    );
};

export default CrossCircle;
