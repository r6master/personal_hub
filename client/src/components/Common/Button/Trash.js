import * as React from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton } from '@mui/material';

const Trash = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton color="error" onClick={handleClick} component="span">
            <DeleteIcon />
        </IconButton>
    );
};

export default Trash;
