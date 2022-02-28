import * as React from 'react';
import ChevronDownIcon from '../Icon/ChevronDown';
import { IconButton } from '@mui/material';
import { arrowUpButtonStyle } from '../Style/CommonComponentStyle';

const ChevronDown = props => {
    const {iconColor } = props;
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
                <ChevronDownIcon color={iconColor} size={15} />
            </IconButton>
    );
};

export default ChevronDown;
