import * as React from 'react';
import ArrowLeftIcon from '../Icon/ArrowLeft';
import { IconButton } from '@mui/material';
import { arrowUpButtonStyle } from '../Style/CommonComponentStyle';

const ArrowLeft = props => {
    const {iconColor, size } = props;
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton
                className={props.ButtonStyle}
                style={arrowUpButtonStyle('1.5rem','1.5rem')}
                onClick={handleClick}
                component="span"
            >
                <ArrowLeftIcon color={iconColor} size={size} />
            </IconButton>
    );
};

export default ArrowLeft;
