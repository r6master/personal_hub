import * as React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import Typography from '@mui/material/Typography';
import { MessageStyle, MessageTitleStyle } from '../Style/CommonComponentStyle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import DeleteIcon from '@mui/icons-material/Delete';
import ButtonBaseFrame from '../Button/BaseFrame';
import * as ColorTypes from '../Style/ColorType';
import BaseFrame from './BaseFrame';

const DeleteMessage = props => {
    const handleClick = (event) => {
        props.onDelete(event);
    };
    const handleClose = (event) => {
        props.onClose(event);
    };
    const renderContents = (
        <article>
            <Typography style={MessageStyle} gutterBottom>
                <WarningAmberIcon fontSize="small" color="warning" /> {props.message}
            </Typography>
            <Typography style={MessageTitleStyle} gutterBottom>
                {props.deleteObjectName}
            </Typography>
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
                icon={<DeleteIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.RED}
                loadingPosition="start"
                title="Delete"
            />
        </article>
    );

    return (
        <BaseFrame
            visible={props.visible}
            title={props.title}
            contents={renderContents}
            action={renderButton}
        />
    );
};

export default DeleteMessage;
