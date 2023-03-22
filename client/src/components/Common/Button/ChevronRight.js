import * as React from 'react';
import ChevronRightIcon from '../Icon/ChevronRight';
import { IconButton } from '@mui/material';
import { arrowUpButtonStyle } from '../Style/CommonComponentStyle';

const ChevronRight = props => {
    const { iconColor } = props;
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton
            className={props.ButtonStyle}
            style={arrowUpButtonStyle('1.5rem', '1.5rem')}
            onClick={handleClick}
            component="span"
        >
            <ChevronRightIcon color={iconColor} size={15} />
        </IconButton>
    );
};

export default ChevronRight;
