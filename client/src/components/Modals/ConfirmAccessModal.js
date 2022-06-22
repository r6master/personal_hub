import {
    Dialog,
    DialogTitle,
    Button,
    DialogContentText,
    DialogContent,
    DialogActions,
} from '@mui/material';
import React from 'react';

const ConfirmAccessModal = props => {
    const { user, onClick, onConfirm, isOpen } = props;

    return (
        <>
            <Dialog open={isOpen}>
                <DialogTitle>Grant Access</DialogTitle>
                <DialogContent>
                    <DialogContentText>{`Do you want to grant access to ${user.email} `}</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClick}>Cancel</Button>
                    {/* <Button color="success" onClick={() => grantAccess(user.id)}> */}
                    <Button onClick={() => onConfirm(user.id)}>Confirm</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ConfirmAccessModal;
