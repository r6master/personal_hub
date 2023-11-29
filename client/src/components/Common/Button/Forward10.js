import * as React from 'react';
import { IconButton } from '@mui/material';
import { BGIconImageButtonStyle } from '../Style/CommonComponentStyle';
import Forward10Icon from '@mui/icons-material/Forward10';

const Forward10 = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton
            sx={{
                width: '50px',
                height: '50px',
                color: '#FFFFFF'
            }}
            onClick={handleClick}
            component="span"
        >
            <Forward10Icon sx={{
                width: '50px',
                height: '50px',
                color: '#FFFFFF'
            }}/>
        </IconButton>
    );
};

export default Forward10;
