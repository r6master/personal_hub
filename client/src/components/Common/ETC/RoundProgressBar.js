import * as React from 'react';
import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import { VideoSiderBarStyle } from '../Style/CommonComponentStyle';

const VideoSiderBar = props => {
    const { value } = props;

    return (
        <Box width={300}>
            <Slider style={VideoSiderBarStyle()} value={value} aria-label="Default" valueLabelDisplay="auto" />
        </Box>
    );
};

export default VideoSiderBar;
