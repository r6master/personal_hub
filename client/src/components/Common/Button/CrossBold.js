import * as React from 'react';
import { IconButton } from '@mui/material';
import * as ColorTypes from '../Style/ColorType';
import CrossIcon from '../Icon/CrossBold';

const CrossBold = props => {
    const { onClick, size, color } = props;

    let buttonSize = 10;
    let buttonColor = ColorTypes.BLACK;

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
        <IconButton onClick={handleClick} component="span" sx={{ padding: '0' }}>
            <CrossIcon color={buttonColor} size={buttonSize} />
        </IconButton>
    );
};

export default CrossBold;
