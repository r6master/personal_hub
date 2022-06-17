import * as React from 'react';
import { IconButton } from '@mui/material';
import '../Style/Common.css';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

const HorizontalMenu = props => {
    const { onClick } = props;

    return (
        <>
            <div className="MoreOptionBox">
                <IconButton aria-label="more" size="big" onClick={onClick}>
                    <MoreHorizIcon fontSize="inherit" />
                </IconButton>
            </div>
        </>
    );
};

export default HorizontalMenu;
