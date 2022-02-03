import * as React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import TextField from '@mui/material/TextField';
import CheckIcon from '@mui/icons-material/Check';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import * as ColorTypes from '../Common/Style/ColorType';
import BaseFrame from '../Common/Modal/BaseFrame';

const CheckPassword = props => {
    const [password, setPassword] = React.useState(null);

    const handleClick = event => {
        props.onClick(password);
    };
    const handleClose = event => {
        setPassword(null);
        props.onClose(event);
    };
    const handleChange = (event) => {
        setPassword(event.target.value);
      };
    const renderContents = (
        <article>
            <TextField
                id="outlined-password-input"
                label="Password"
                type="password"
                value={password}
                onChange={handleChange}
                autoComplete="current-password"
                sx={{"width" : '400px' }}
            />
        </article>
    );
    const renderButton = (
        <article>
            <ButtonBaseFrame
                onClick={handleClose}
                icon={<CloseIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.GRAY}
                loadingPosition="start"
                title="Cancel"
            />
            <ButtonBaseFrame
                onClick={handleClick}
                icon={<CheckIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.BLUE}
                loadingPosition="start"
                title="OPEN"
            />
        </article>
    );

    return (
        <BaseFrame
            visible={props.visible}
            title= 'Input Password'
            contents={renderContents}
            action={renderButton}
        />
    );
};

export default CheckPassword;
