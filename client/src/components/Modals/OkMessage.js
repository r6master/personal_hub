import * as React from 'react';
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { DeleteMessageStyle, DeleteTitleStyle } from './ModalStyle';
import BaseFrame from '../Common/Button/BaseFrame';
import * as ColorTypes from '../Common/Style/ColorType'

export const OkMessage = props => {
    const {visible, title, message, okObject, onOk, onClose} = props

    const handleClickOk = () => {
        onOk();
    };

    const handleCancelClick = () => {
        onClose();
    };

    return (
        <Dialog aria-labelledby="customized-dialog-title" open={visible}>
            <DialogTitle id="customized-dialog-title">{title}</DialogTitle>
            <DialogContent dividers>
                <Typography style={DeleteMessageStyle} gutterBottom>
                    {message}
                </Typography>
                <Typography style={DeleteTitleStyle} gutterBottom>
                    {okObject}
                </Typography>
            </DialogContent>
            <DialogActions>
                <BaseFrame
                    onClick={handleCancelClick}
                    icon={<CloseIcon />}
                    isOutlined={true}
                    isLoading={false}
                    width="100%"
                    colorType={ColorTypes.GRAY}
                    loadingPosition="start"
                    title="Cancel"
                />
                <BaseFrame
                   onClick={handleClickOk}
                   icon={<CheckIcon/>}
                   isOutlined={false}
                   isLoading={false}
                   colorType={ColorTypes.BLUE}
                   loadingPosition='start'
                   title='Confirm'
                   width="100%"
               /> 
            </DialogActions>
        </Dialog>
    );
};

export default OkMessage;
