import * as React from 'react';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { IconButton } from '@mui/material';

const Copy = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton onClick={handleClick} size="small">
            <ContentCopyIcon fontSize="inherit" />
        </IconButton>
    );
};

export default Copy;
