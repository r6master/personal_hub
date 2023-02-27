import * as React from 'react';
import { IconButton } from '@mui/material';
import AlarmIcon from '../Icon/Alarm';
import * as ColorTypes from '../Style/ColorType';
import EffectBadge from '../ETC/EffectBadge';

const Alarm = props => {
    const { isNew, color, size, isDisableRipple } = props;
    // const { isNew, onClick, color, size } = props;

    let rippleDisable = false;
    if (isDisableRipple) rippleDisable = isDisableRipple;

    const handleClick = () => { };

    return (
        <>
            <IconButton onClick={handleClick} component="span" sx={{ padding: 'unset !important' }} disableRipple={rippleDisable}>
                {isNew ? (
                    <EffectBadge
                        color={ColorTypes.RED}
                        positionVertical={'top'}
                        positionHorizontal={'right'}
                        variant="dot"
                        component={<AlarmIcon color={color} size={size} />}
                    />
                ) : (
                    <AlarmIcon color={color} size={size} />
                )}
            </IconButton>
        </>
    );
};

export default Alarm;
