import * as React from 'react';
import {
    Snackbar,
    Alert
} from '@mui/material';

const Notification = props => {
    const { visible, type, message, onClose } = props;
    const handleNotificationClose = () => {
        onClose();
    }

    return (
        <Snackbar
                open={visible}
                autoHideDuration={6000}
                onClose={handleNotificationClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert
                    onClose={handleNotificationClose}
                    severity={type}
                    sx={{ width: '100%' }}
                >
                    {message}
                </Alert>
            </Snackbar>
    );
};

export default Notification;
