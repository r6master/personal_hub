import * as React from 'react';
import { IconButton } from '@mui/material';
import Edit from '../Icon/EditBadgeIcon';
// import * as ColorTypes from '../Style/ColorType';

const EditBadge = props => {
    const { onClick, size, color, bgColor } = props;

    const handleClick = (e) => {
        onClick(e);
    };

    return (
        <IconButton onClick={(e) => handleClick(e)} component="span" disableRipple={true}>
            <Edit color={color} size={size} bgColor={bgColor} />
        </IconButton>
    );
};

export default EditBadge;
