import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

const BaseFrame = props => {
    return (
        <Dialog
            aria-labelledby="customized-dialog-title"
            open={props.visible}
            maxWidth={props.maxWidth}
        >
            <DialogTitle id="customized-dialog-title">{props.title}</DialogTitle>
            <DialogContent dividers>{props.contents}</DialogContent>
            <DialogActions>{props.action}</DialogActions>
        </Dialog>
    );
};

export default BaseFrame;
