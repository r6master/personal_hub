import * as React from 'react';
import { styled } from '@mui/material/styles';
import Slider from '@mui/material/Slider';

const VideoSiderBarStyle = styled(Slider)(({ props }) => ({
    padding: '0px',
    color: '#FFFFFF',
    width: '100%',
    height: 4,
    zIndex: '0',
    '& .MuiSlider-track': {
        border: 'none',
    },
    '& .MuiSlider-thumb': {
        height: 12,
        width: 12,
        backgroundColor: '#fff',
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.25)',
        visibility: props.isVideoHover === true ? 'visible' : 'hidden',
        '&:focus, &:hover, &.Mui-active, &.Mui-focusVisible': {
            boxShadow: 'inherit',
        },
        '&:before': {
            display: 'none',
        },
    },
    '& .MuiSlider-valueLabel': {
        lineHeight: 1.2,
        fontSize: 12,
        background: 'unset',
        padding: 0,
        width: 32,
        height: 32,
        borderRadius: '50% 50% 50% 0',
        backgroundColor: '#52af77',
        transformOrigin: 'bottom left',
        transform: 'translate(50%, -100%) rotate(-45deg) scale(0)',
        '&:before': { display: 'none' },
        '&.MuiSlider-valueLabelOpen': {
            transform: 'translate(50%, -100%) rotate(-45deg) scale(1)',
        },
        '& > *': {
            transform: 'rotate(45deg)',
        },
    },
    ["@media (pointer : coarse)"] : {
        padding: 0
    }
}));

const ThumbNoneVideoSiderBarStyle = styled(Slider)(() => ({
    padding: '0px',
    color: '#FFFFFF',
    width: '100%',
    height: 4,
    zIndex: '0',
    '& .MuiSlider-track': {
        border: 'none',
    },
    '& .MuiSlider-thumb': {
        height: 12,
        width: 12,
        backgroundColor: '#fff',
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.25)',
        display: 'none',
        '&:focus, &:hover, &.Mui-active, &.Mui-focusVisible': {
            boxShadow: 'inherit',
        },
        '&:before': {
            display: 'none',
        },
    },
    '& .MuiSlider-valueLabel': {
        lineHeight: 1.2,
        fontSize: 12,
        background: 'unset',
        padding: 0,
        width: 32,
        height: 32,
        borderRadius: '50% 50% 50% 0',
        backgroundColor: '#52af77',
        transformOrigin: 'bottom left',
        transform: 'translate(50%, -100%) rotate(-45deg) scale(0)',
        '&:before': { display: 'none' },
        '&.MuiSlider-valueLabelOpen': {
            transform: 'translate(50%, -100%) rotate(-45deg) scale(1)',
        },
        '& > *': {
            transform: 'rotate(45deg)',
        },
    },
    ["@media (pointer : coarse)"] : {
        padding: 0
    }
}));

const VideoSiderBar = props => {
    const { value, onPlayChange, onPlayChangeCommitted, isThumb, isControl } = props;

    const [isVideoHover, setIsVideoHover] = React.useState(false);

    const handleChange = e => {
        onPlayChange(e.target.value);
    };

    const handleChangeCommitted = () => {
        onPlayChangeCommitted();
    };

    const handleHover = (value) => {
        setIsVideoHover(value);
    }

    return (
        <>
            {isControl && isThumb ? (
                <VideoSiderBarStyle
                    valueLabelDisplay="off"
                    aria-label="pretto slider"
                    value={value}
                    onChange={handleChange}
                    onChangeCommitted={handleChangeCommitted}
                    props={{ isVideoHover }}
                    onMouseEnter={() => handleHover(true)}
                    onMouseLeave={() => handleHover(false)}
                />
            ) : (
                <ThumbNoneVideoSiderBarStyle
                    valueLabelDisplay="off"
                    aria-label="pretto slider"
                    value={value}
                    onChange={handleChange}
                    onChangeCommitted={handleChangeCommitted}
                />
            )}
        </>
    );
};

export default VideoSiderBar;
