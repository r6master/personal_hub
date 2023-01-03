import React from 'react';
import ReactLoading from 'react-loading';
import LinearProgress from '@mui/material/LinearProgress';
import { Box, Typography } from '@mui/material';

const UploadProgressBar = props => {
    const { progress } = props;
    return (
        <div className="UploadProgressBar">
            <ReactLoading type="spinningBubbles" color="#FFFFFF" height={93} width={93} />
            <label className="Title2">Uploading</label>
            <Box
                sx={{
                    width: '15%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Box sx={{ width: '100%', mr: 1 }}>
                    <LinearProgress
                        sx={{ height: '1rem', borderRadius: '.5rem' }}
                        variant="determinate"
                        {...props}
                        value={progress}
                    />
                </Box>
                <Box sx={{ minWidth: 35 }}>
                    <Typography variant="body2" color="text.secondary">{`${Math.round(
                        progress,
                    )}%`}</Typography>
                </Box>
            </Box>
        </div>
    );
};

export default UploadProgressBar;
