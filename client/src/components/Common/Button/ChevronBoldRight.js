import * as React from 'react';
import ChevronBoldRightIcon from '../Icon/ChevronBoldRight';
import { IconButton } from '@mui/material';
import { arrowUpButtonStyle } from '../Style/CommonComponentStyle';

const ChevronBoldRight = props => {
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
            <ChevronBoldRightIcon color={iconColor} size={iconSize} />
        </IconButton>
    );
};

export default ChevronBoldRight;
