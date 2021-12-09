import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CloseIcon from '@mui/icons-material/Close';
import Typography from '@mui/material/Typography';
import { CancelButtonStyle, DeleteMessageStyle, DeleteTitleStyle } from './ModalStyle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import DeleteIcon from '@mui/icons-material/Delete';

const DeleteMessage = props => {
    const handleClickOpen = () => {
        props.onDelete();
    };
    const handleClose = () => {
        props.onClose();
    };

    return (
        <Dialog aria-labelledby="customized-dialog-title" open={props.visible}>
            <DialogTitle id="customized-dialog-title">{props.title}</DialogTitle>
            <DialogContent dividers>
                <Typography style={DeleteMessageStyle} gutterBottom>
                    <WarningAmberIcon fontSize="small" color="warning" /> {props.message}
                </Typography>
                <Typography style={DeleteTitleStyle} gutterBottom>
                    {props.deleteObject}
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={handleClose}
                    startIcon={<CloseIcon />}
                    variant="outlined"
                    style={CancelButtonStyle}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleClickOpen}
                    startIcon={<DeleteIcon />}
                    variant="outlined"
                    color="error"
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteMessage;
