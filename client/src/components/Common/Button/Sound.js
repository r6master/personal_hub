import Speaker from '../Icon/Speaker2';
import SpeakerDisabled from '../Icon/SpeakerDisabled';
import * as React from 'react';
import { IconButton } from '@mui/material';
import { soundButtonStyle } from '../Style/CommonComponentStyle';
import ChevronDownButton from '../Icon/ChevronDownSmall';

const Sound = props => {
    const { BGColor, iconColor, slashIconColor, slashBGColor, onClick } = props;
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
                style={soundButtonStyle(isSpeaker === true ? BGColor : slashBGColor)}
                onClick={handleClick}
                component="span"
                disableRipple
                disableTouchRipple
            >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 12px' }}>
                    {isSpeaker ? (
                        <Speaker color={iconColor} size={24} />
                    ) : (
                        <SpeakerDisabled color={slashIconColor} size={24} />
                    )}
                </span>
                {/* <span style={{ padding: '10px 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ChevronDownButton color={isSpeaker === true ? iconColor : slashIconColor} size={24} />
                </span> */}
            </IconButton>
        </>
    );
};

export default Sound;
