import * as React from 'react';
import ChevronDown from '../Icon/ChevronDown';
import { IconButton } from '@mui/material';
import { arrowUpButtonStyle } from '../Style/CommonComponentStyle';

const ArrowDown = props => {
    const {iconColor } = props;
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton
                className={props.ButtonStyle}
                style={arrowUpButtonStyle}
                onClick={handleClick}
                component="span"
            >
                <ChevronDown color={iconColor} size={15} />
            </IconButton>
    );
};

export default ArrowDown;
