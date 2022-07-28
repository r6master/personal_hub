import * as React from 'react';
import UsersMore from '../Icon/UsersMore';
import { IconButton } from '@mui/material';
import { addUserButtonStyle } from '../Style/CommonComponentStyle';
import '../Style/Common.css';

const AddUsers = props => {
    const { BGColor, borderColor, iconColor, onClick, userNumber } = props;

    const handleClick = event => {
        onClick();
    };

    return (
        <IconButton
            className={props.ButtonStyle}
            style={addUserButtonStyle(BGColor, borderColor)}
            onClick={handleClick}
            component="span"
        >
            <UsersMore color={iconColor} size={19} />
            <label className="NumberLabel Caption2">{userNumber ? userNumber : 0}</label>
        </IconButton>
    );
};

export default AddUsers;
