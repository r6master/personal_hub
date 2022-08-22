import * as React from 'react';
import { IconButton } from '@mui/material';
import SettingIcon from '../Icon/Setting';
// import * as ColorTypes from '../Style/ColorType';
// import EffectBadge from '../ETC/EffectBadge';

const Setting = props => {
    const { color, size, onClick } = props;

    const handleClick = () => {
        onClick();
    };

    return (
        <>
            <IconButton
                onClick={onClick ? handleClick : null}
                component="span"
                sx={{ padding: 'unset' }}
            >
                <SettingIcon color={color} size={size} />
            </IconButton>
        </>
    );
};

export default Setting;
