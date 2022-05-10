import * as React from 'react';
import { IconButton } from '@mui/material';
import CrossIcon from '../Icon/CrossCircle';
// import * as ColorTypes from '../Style/ColorType';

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
