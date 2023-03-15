import * as React from 'react';
import { IconButton } from '@mui/material';
import SendIcon from '../Icon/Send';
import { SendButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';

const Send = props => {
    const { size, BGColor, onClick } = props;
    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton style={SendButtonStyle(size, BGColor)} onClick={handleClick} component="span">
            <SendIcon color={ColorTypes.MAINBLUE} />
        </IconButton>
    );
};

export default Send;
