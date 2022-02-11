import * as React from 'react';
import UsersMore from '../Icon/UsersMore';
import { IconButton } from '@mui/material';
import { addUserButtonStyle } from '../Style/CommonComponentStyle';

const AddUsers = props => {
    const { BGColor,borderColor, iconColor } = props;

    const handleClick = event => {
        
    };

    return (
        <IconButton
            className={props.ButtonStyle}
            style={addUserButtonStyle(BGColor, borderColor)}
            onClick={handleClick}
            component="span"
        >
            <UsersMore color={iconColor} size={20} />
        </IconButton>
    );
};

export default AddUsers;
