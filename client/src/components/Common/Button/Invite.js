import * as React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { InviteButtonStyle } from '../Style/CommonComponentStyle';
import { Badge, Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';
import ChatIcon from '../Icon/Chat';
import EffectBadge from '../ETC/EffectBadge';
import * as ColorTypes from '../Style/ColorType';
import MailIcon from '../../Common/Icon/Mail';

const Invite = props => {
    const { isNew, onClick } = props;

    const handleClick = event => {
        onClick(event);
    };

    return isNew ? (
        <IconButton style={InviteButtonStyle} onClick={handleClick} component="span">
            <EffectBadge
                color={ColorTypes.MAINBLUE}
                positionVertical={'top'}
                positionHorizontal={'right'}
                variant="dot"
                component={<MailIcon color={ColorTypes.DARKGRAY} />}
            />
        </IconButton>
    ) : (
        <IconButton style={InviteButtonStyle} onClick={handleClick} component="span">
            <MailIcon color={ColorTypes.DARKGRAY} />
        </IconButton>
    );
};

export default Invite;
