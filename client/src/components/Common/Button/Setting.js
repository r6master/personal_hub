import * as React from 'react';
import { IconButton } from '@mui/material';
import SettingIcon from '../Icon/Setting';
// import * as ColorTypes from '../Style/ColorType';
// import EffectBadge from '../ETC/EffectBadge';

const Setting = props => {
    const { color, size, onClick, isDisableRipple } = props;

    const handleClick = () => {
        onClick();
    };

    let rippleDisable = false;
    if (isDisableRipple) rippleDisable = isDisableRipple

    return (
        <>
            <IconButton
                onClick={onClick ? handleClick : null}
                component="span"
                sx={{ padding: 'unset !important' }}
                disableRipple={rippleDisable}
            >
                <SettingIcon color={color} size={size} />
            </IconButton>
        </>
    );
};

export default Setting;
