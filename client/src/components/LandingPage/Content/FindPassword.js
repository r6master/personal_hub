import * as React from 'react';
import { FormHelperText } from '@mui/material';
import '../Style/SubContentFrame.css';
import axios from 'axios';
import Notification from '../../Common/ETC/Notification';
import * as types from '../types';

const FindPassword = props => {
    const { onChangePage } = props;
    const [email, setEmail] = React.useState('');
    const [emailError, setEmailError] = React.useState(null);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    // call stored email
    React.useEffect(() => {
        return () => {
            setEmail('');
        };
    }, []);

    const handleEmail = event => {
        setEmail(event.target.value);
        setEmailError('');
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handlePasswordReset = async e => {
        const request = await axios.post('/api/reset_password', {
            email,
            url: window.location.hostname
        });

        if (request.data.message === 'Error: Email not found') {
            setNotification({
                open: true,
                message: 'Please check your email and try again',
                type: 'error',
            });
        }

        if (request.data.message === 'Error: First name does not match') {
            setNotification({
                open: true,
                message: 'Email associated with your first name is not found',
                type: 'error',
            });
        }

        if (request.data.is_success) {
            setNotification({
                open: true,
                message: 'Please check your inbox and/or spam folder',
                type: 'success',
            });
            onChangePage(types.PAGE_TYPE.landingPage)
        } else {
            setNotification({
                open: true,
                message: request.data.message,
                type: 'error',
            });
        }
    };

    return (
        <>
            <div className="InputBox">
                <label className="Body2">
                    Enter the email address associated with your account
                </label>
                <input className="InputText" value={email} onChange={handleEmail}></input>
                <FormHelperText error={true}>
                    {emailError
                        ? emailError
                        : null || (email && email.length === 0)
                        ? 'Email is required'
                        : null}
                </FormHelperText>
            </div>
            <div className="ButtonBox">
                <button className="Headline" onClick={handlePasswordReset}>
                    Send
                </button>
            </div>
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
};

export default FindPassword;
