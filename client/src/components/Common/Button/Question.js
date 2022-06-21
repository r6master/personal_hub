import * as React from 'react';
import { IconButton } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

const Question = props => {
    const { onClick, color } = props;
    const handleClick = e => {
        onClick(e);
    };

    return (
        <IconButton onClick={handleClick} component="span">
            <HelpOutlineIcon sx={{ color: color }} />
        </IconButton>
    );
};

export default Question;
