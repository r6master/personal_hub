import * as React from 'react';
import { IconButton } from '@mui/material';
import { crossButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import CrossIcon from '../Icon/Cross';

const Invite = props => {
    const { onClick } = props;

    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton onClick={handleClick} component="span">
            <CrossIcon color={ColorTypes.GRAY} size={24} />
        </IconButton>
    );
};

export default Invite;
