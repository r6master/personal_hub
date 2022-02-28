import * as React from 'react';
import ChevronBoldLeftIcon from '../Icon/ChevronBoldLeft';
import { IconButton } from '@mui/material';
import { arrowUpButtonStyle } from '../Style/CommonComponentStyle';

const ChevronBoldLeft = props => {
    const { onClick, iconColor, width, height, iconSize } = props;
    
    const handleClick = event => {
        onClick();
    };

    return (
        <IconButton
            className={props.ButtonStyle}
            style={arrowUpButtonStyle(width, height)}
            onClick={handleClick}
            component="span"
        >
            <ChevronBoldLeftIcon color={iconColor} size={iconSize} />
        </IconButton>
    );
};

export default ChevronBoldLeft;
