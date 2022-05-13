import { IconButton } from '@mui/material';
import React from 'react';
import { FormatListBulleted, GridView } from '@mui/icons-material';
import { useEffect } from 'react';
const ViewMode = props => {
    const { viewMode, onClick } = props;
    useEffect(() => {
        console.log(viewMode);
    }, [viewMode]);

    return (
        <IconButton onClick={onClick} aria-label="view mode">
            {viewMode === 'listView' ? <FormatListBulleted /> : <GridView />}
        </IconButton>
    );
};

export default ViewMode;
