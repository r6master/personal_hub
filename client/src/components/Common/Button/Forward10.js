import * as React from 'react';
import { IconButton } from '@mui/material';
import {
    BGIconImageButtonStyle
} from '../Style/CommonComponentStyle';
import Forward10Icon from '@mui/icons-material/Forward10';

const Forward10 = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton
        className={props.ButtonStyle}
            style={
                BGIconImageButtonStyle(props.BGColor, props.iconColor)
            }
            onClick={handleClick}
            component="span"
        >
            <Forward10Icon />
        </IconButton>
    );
};

export default Forward10;
