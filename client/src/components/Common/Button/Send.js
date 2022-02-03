import * as React from 'react';
import SendIcon from '@mui/icons-material/Send';
import { IconButton } from '@mui/material';
import {
    SendButtonStyle
} from '../Style/CommonComponentStyle';

const Send = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton style={SendButtonStyle} onClick={handleClick} component="span">
            <SendIcon />
        </IconButton>
    );
};

export default Send;