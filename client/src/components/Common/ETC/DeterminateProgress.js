import React from 'react';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import CircularProgress, { circularProgressClasses } from '@mui/material/CircularProgress';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

const DeterminateProgress = props => {
    const { value } = props;
    return (
        <Box sx={{ position: 'relative' }}>
            <CircularProgress
                variant="determinate"
                sx={{
                    color: theme => theme.palette.grey[theme.palette.mode === 'light' ? 400 : 400],
                }}
                size={24}
                thickness={6}
                {...props}
                value={100}
            />
            <CircularProgress
                variant="determinate"
                disableShrink
                sx={{
                    color: theme => (theme.palette.mode === 'light' ? '#3E7BFA' : '#3E7BFA'),
                    position: 'absolute',
                    left: 0,
                    [`& .${circularProgressClasses.circle}`]: {
                        strokeLinecap: 'round',
                    },
                }}
                size={24}
                thickness={6}
                value={value}
                {...props}
            />
        </Box>
    );
};

export default DeterminateProgress;
