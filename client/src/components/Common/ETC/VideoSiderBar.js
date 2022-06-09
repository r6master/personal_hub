import * as React from 'react';
import { VideoSiderBarStyle } from '../Style/CommonComponentStyle';

const VideoSiderBar = props => {
    const { value, onPlayChange, onPlayChangeCommitted } = props;

    const handleChange = e =>{
        onPlayChange(e.target.value)
    }

    const handleChangeCommitted = () =>{
        onPlayChangeCommitted()
    }

    return (
        <>
            <VideoSiderBarStyle
                valueLabelDisplay="off"
                aria-label="pretto slider"
                value={value}
                onChange={handleChange}
                onChangeCommitted={handleChangeCommitted}
                
            />
        </>
    );
};

export default VideoSiderBar;
