import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import { DeleteMessageStyle, DeleteTitleStyle } from './ModalStyle';
import { LoadingButton } from '@mui/lab';
import * as ColorTypes from '../Common/Style/ColorType'
import BaseFrame from '../Common/Button/BaseFrame';

function SaveEditMessage(props) {
    const {visible, title, message, saveEditObject, isEdit, onSave, onEdit, onClose} = props

    const handleClickSave= () => {
        onSave()
    }
    const handleClickEdit = () => {
        onEdit()
    }

    const handleCancelClick = () => {
        onClose()
    }

    return (
        <Dialog aria-labelledby='customized-dialog-title' open={visible}>
            <DialogTitle id='customized-dialog-title'>{title}</DialogTitle>
            <DialogContent dividers>
                <Typography style={DeleteMessageStyle} gutterBottom>
                    {message}
                </Typography>
                <Typography style={DeleteTitleStyle} gutterBottom>
                    {saveEditObject}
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
                >
                    Cancel
                </BaseFrame>
                { isEdit ?
                   <BaseFrame
                   onClick={handleClickEdit}
                   icon={<EditIcon/>}
                   isOutlined={false}
                   isLoading={false}
                   colorType={ColorTypes.BLUE}
                   loadingPosition='start'
                   title='Edit'
                   width="100%"
               />
                 : 

            <BaseFrame
            onClick={handleClickSave}
            icon={<SaveIcon/>}
            // isDisabled={isSave}
            isOutlined={false}
            isLoading={false}
            colorType={ColorTypes.BLUE}
            loadingPosition='start'
            title='Save'
            width="100%"
        />

                }


             
            </DialogActions>
        </Dialog>   
    );
}

export default SaveEditMessage;