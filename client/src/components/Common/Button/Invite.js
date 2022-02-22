import * as React from 'react';
import { IconButton } from '@mui/material';
import { InviteButtonStyle } from '../Style/CommonComponentStyle';
import EffectBadge from '../ETC/EffectBadge';
import * as ColorTypes from '../Style/ColorType';
import InboxIcon from '../../Common/Icon/Inbox';
import InBoxOpenIcon from '../../Common/Icon/InBoxOpen';

const Invite = props => {
    const { isNew, isFilter, onClick } = props;

    const handleClick = event => {
        let result = isFilter;
        if (isFilter) result = false;
        else result = true;
        onClick(result);
    };

    return isFilter ? (
        <IconButton
            style={InviteButtonStyle(ColorTypes.MAINBLUE, ColorTypes.WHITE)}
            onClick={handleClick}
            component="span"
        >
            <InBoxOpenIcon color={ColorTypes.WHITE} />
        </IconButton>
    ) : isNew ? (
        <IconButton
            style={InviteButtonStyle(ColorTypes.WHITE, ColorTypes.WHITE_GRAY)}
            onClick={handleClick}
            component="span"
        >
            <EffectBadge
                color={ColorTypes.MAINBLUE}
                positionVertical={'top'}
                positionHorizontal={'right'}
                variant="dot"
                component={<InboxIcon color={ColorTypes.DARKGRAY} />}
            />
        </IconButton>
    ) : (
        <IconButton
            style={InviteButtonStyle(ColorTypes.WHITE, ColorTypes.WHITE_GRAY)}
            onClick={handleClick}
            component="span"
        >
            <InboxIcon color={ColorTypes.DARKGRAY} />
        </IconButton>
    );
};

export default Invite;
