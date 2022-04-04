import * as React from 'react';
import Microphone from '../Icon/Microphone';
import Pause from '../Icon/Pause';
import Resume from '../Icon/Resume';
import { IconButton } from '@mui/material';
import { PlayButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';

const Play = props => {
    const { onClick } = props;
    const [isPlay, setIsPlay] = React.useState(true);
    
    const handleClick = event => {
        let result = isPlay;
        if (isPlay) {
            result = false;
        } else {
            result = true;
        }
        setIsPlay(result);
        onClick(result);
    };

    return (
        <>
            <IconButton
                style={PlayButtonStyle()}
                onClick={handleClick}
                component="span"
            >
                {isPlay ? (
                    <Pause />
                ) : (
                    <Resume />
                )}
            </IconButton>
        </>
    );
};

export default Play;
