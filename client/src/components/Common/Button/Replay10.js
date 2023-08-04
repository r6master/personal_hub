import * as React from 'react';
import { IconButton } from '@mui/material';
import {
    BGIconImageButtonStyle
} from '../Style/CommonComponentStyle';
import Replay10Icon from '@mui/icons-material/Replay10';

const Replay10 = props => {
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
            <Replay10Icon />
        </IconButton>
    );
};

export default Replay10;
