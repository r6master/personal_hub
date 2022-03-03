import * as React from 'react';
import { IconButton } from '@mui/material';
import SettingIcon from '../Icon/Setting';
import * as ColorTypes from '../Style/ColorType';
import EffectBadge from '../ETC/EffectBadge';

const Setting = props => {
    const { isNew, onClick, color, size } = props;

    const handleClick = () => {
        
    };

    return (
        <>
            <IconButton
                onClick={handleClick}
                component="span"
            >
                <SettingIcon color={color} size={size} />
            </IconButton>
        </>
    );
};

export default Setting;
