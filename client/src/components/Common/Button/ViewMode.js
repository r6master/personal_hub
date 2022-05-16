import { IconButton } from '@mui/material';
import React from 'react';
import { FormatListBulleted, GridView } from '@mui/icons-material';

const ViewMode = props => {
    const { viewMode, onClick } = props;

    return (
        <IconButton onClick={onClick} aria-label="view mode">
            {viewMode === 'listView' ? <FormatListBulleted /> : <GridView />}
        </IconButton>
    );
};

export default ViewMode;
