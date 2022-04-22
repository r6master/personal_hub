import * as React from 'react';
import Microphone from '../Icon/Microphone';
import MicrophoneDisabled from '../Icon/MicrophoneDisabled';
import { IconButton } from '@mui/material';
import { soundButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
// import ChevronDownButton from './ChevronDown';

const Mic = props => {
    const { BGColor, iconColor, onClick } = props;
    const [isMic, setIsMic] = React.useState(true);

    const handleClick = event => {
        let result = isMic;
        if (isMic) {
            result = false;
        } else {
            result = true;
        }
        setIsMic(result);
        onClick();
    };

    return (
        <>
            <IconButton
                className={props.ButtonStyle}
                style={soundButtonStyle(BGColor)}
                onClick={handleClick}
                component="span"
            >
                {isMic ? (
                    <Microphone color={iconColor} size={20} />
                ) : (
                    <MicrophoneDisabled
                        color={iconColor}
                        diagonalColor={ColorTypes.RED}
                        size={20}
                    />
                )}
            </IconButton>
            {/* <ChevronDownButton iconColor={iconColor} /> */}
        </>
    );
};

export default Mic;
