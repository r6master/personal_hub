import * as React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { BGIconImageButtonStyle } from '../Style/CommonComponentStyle';
import { Badge, Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';
import ChatIcon from '../Icon/Chat';
import EffectBadge from '../ETC/EffectBadge';
import * as ColorTypes from '../Style/ColorType';

const StyledBadge = styled(Badge)(({ theme }) => ({
    '& .MuiBadge-badge': {
        backgroundColor: ColorTypes.MAINBLUE,
        color: ColorTypes.MAINBLUE,
        boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
        '&::after': {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            animation: 'ripple 1.2s infinite ease-in-out',
            border: '1px solid currentColor',
            content: '""',
        },
    },
    '@keyframes ripple': {
        '0%': {
            transform: 'scale(.8)',
            opacity: 1,
        },
        '100%': {
            transform: 'scale(2.4)',
            opacity: 0,
        },
    },
}));

const Invite = props => {
    const { isNew } = props;
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton
            className={props.ButtonStyle}
            style={BGIconImageButtonStyle(props.BGColor, null)}
            onClick={handleClick}
            component="span"
        >
            <EffectBadge 
            color={ColorTypes.MAINBLUE}
            positionVertical={'top'}
            positionHorizontal={'right'}
            variant='dot'
            component={<ChatIcon color={ColorTypes.WHITE} />}
            />
        </IconButton>
    );
};

export default Invite;
