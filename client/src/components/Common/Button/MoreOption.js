import * as React from 'react';
import { IconButton } from '@mui/material';
import '../Style/Common.css';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const MoreOption = props => {
    const {
        onClick,
    } = props;

    return (
        <>
            <IconButton aria-label="more" size="big" onClick={onClick}>
                <MoreVertIcon fontSize="inherit" />
            </IconButton>
        </>
    );
};

export default MoreOption;
