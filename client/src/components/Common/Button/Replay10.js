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
        sx={{
            width: '50px',
            height: '50px',
            color: '#FFFFFF'
        }}
            onClick={handleClick}
            component="span"
        >
            <Replay10Icon sx={{
                width: '50px',
                height: '50px',
                color: '#FFFFFF'
            }}/>
        </IconButton>
    );
};

export default Replay10;
