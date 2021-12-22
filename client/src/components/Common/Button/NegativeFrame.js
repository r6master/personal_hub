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

const NegativeFrame = props => {
    const handleClickOpen = () => {
        props.onDelete();
    };
    const handleClose = () => {
        props.onClose();
    };

    return (
        <Button
            onClick={handleClickOpen}
            startIcon={<DeleteIcon />}
            variant="outlined"
            color={props.isRed ? "error":""}
        >
            {props.title}
        </Button>
    );
};

export default NegativeFrame;
