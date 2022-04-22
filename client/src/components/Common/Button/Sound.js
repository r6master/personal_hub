import Speaker from '../Icon/Speaker2';
import SpeakerDisabled from '../Icon/SpeakerDisabled';
import * as React from 'react';
import { IconButton } from '@mui/material';
import { soundButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
// import ChevronDownButton from './ChevronDown';

const Sound = props => {
    const { BGColor, iconColor, onClick } = props;
    // const { BGColor, iconColor, isOption, onClick } = props;
    const [isSpeaker, setIsSpeaker] = React.useState(true);

    const handleClick = event => {
        if (isSpeaker) {
            setIsSpeaker(false);
        } else {
            setIsSpeaker(true);
        }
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
                {isSpeaker ? (
                    <Speaker color={iconColor} size={20} />
                ) : (
                    <SpeakerDisabled color={iconColor} diagonalColor={ColorTypes.RED} size={20} />
                )}
            </IconButton>
            {/* <ChevronDownButton iconColor={iconColor} /> */}
        </>
    );
};

export default Sound;
