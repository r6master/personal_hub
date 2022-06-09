import * as React from 'react';
import Pause from '../Icon/Pause';
import Resume from '../Icon/Resume';
import { IconButton } from '@mui/material';
import { PlayButtonStyle } from '../Style/CommonComponentStyle';
// import Microphone from '../Icon/Microphone';
// import * as ColorTypes from '../Style/ColorType';

const Play = props => {
    const { onClick, isPlay, backgroundColor, iconColor } = props;

    const handleClick = event => {
        let result = isPlay;
        if (isPlay) {
            result = false;
        } else {
            result = true;
        }
        onClick(result);
    };

    return (
        <>
            <IconButton
                style={PlayButtonStyle(backgroundColor)}
                onClick={handleClick}
                component="span"
            >
                {isPlay ? <Pause color={iconColor} /> : <Resume color={iconColor} />}
            </IconButton>
        </>
    );
};

export default Play;
