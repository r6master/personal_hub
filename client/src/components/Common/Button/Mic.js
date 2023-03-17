import * as React from 'react';
import Microphone from '../Icon/Microphone';
import MicrophoneDisabled from '../Icon/MicrophoneDisabled';
import { IconButton } from '@mui/material';
import { soundButtonStyle } from '../Style/CommonComponentStyle';
import ChevronDownButton from '../Icon/ChevronDownSmall';

const Mic = props => {
    const { BGColor, iconColor, slashIconColor, slashBGColor, onClick } = props;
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
                style={soundButtonStyle(isMic === true ? BGColor : slashBGColor)}
                onClick={handleClick}
                component="span"
                disableRipple
                disableTouchRipple
            >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 12px' }}>
                    {isMic ? (
                        <Microphone color={iconColor} size={24} />
                    ) : (
                        <MicrophoneDisabled
                            color={slashIconColor}
                            size={24}
                        />
                    )}
                </span>
                {/* <span style={{ padding: '10px 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ChevronDownButton color={isMic === true ? iconColor : slashIconColor} size={24} />
                </span> */}
            </IconButton>
        </>
    );
};

export default Mic;
