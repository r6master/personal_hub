import * as React from 'react';
import { Snackbar, Alert } from '@mui/material';

const compareProps = (prev, next) => {
    return(prev.visible === next.visible 
        && prev.type === next.type 
        && prev.message === next.message)
} 

const Notification = props => {
    const { visible, type, message, onClose } = props;
    const handleNotificationClose = () => {
        onClose();
    };




    return (
        <Snackbar
            open={visible}
            autoHideDuration={6000}
            onClose={handleNotificationClose}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
            <Alert onClose={handleNotificationClose} severity={type} sx={{ width: '100%', marginTop: '84px' }}>
                {message}
            </Alert>
        </Snackbar>
    );
};

export default React.memo(Notification, compareProps);
