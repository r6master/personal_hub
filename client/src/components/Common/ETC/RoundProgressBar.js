import * as React from 'react';
import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import { VideoSiderBarStyle } from '../Style/CommonComponentStyle';

const VideoSiderBar = props => {
    const { value } = props;

    return (
        <>
            <VideoSiderBarStyle valueLabelDisplay="auto" aria-label="pretto slider" value={value} />
        </>
    );
};

export default VideoSiderBar;
