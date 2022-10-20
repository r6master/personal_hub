import * as React from 'react';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { IconButton } from '@mui/material';
import {
    SendButtonStyle
} from '../Style/CommonComponentStyle';

const File = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton style={SendButtonStyle} onClick={handleClick} component="span">
            <AttachFileIcon />
        </IconButton>
    );
};

export default File;