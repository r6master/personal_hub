import * as React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import {
    BGIconImageButtonStyle
} from '../Style/CommonComponentStyle';

const ExitCircle = props => {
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
            <CloseIcon />
        </IconButton>
    );
};

export default ExitCircle;
