import { FormControl, IconButton, InputAdornment, InputLabel } from '@material-ui/core';
import {
    Box,
    Checkbox,
    Divider,
    FormControlLabel,
    FormLabel,
    Link,
    Modal,
    TextField,
    Typography,
} from '@mui/material';
import React from 'react';
import { useState, useEffect } from 'react';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import * as ColorTypes from '../../Common/Style/ColorType';
import { FormLabelStyle, LinkStyle } from '../Style/LandingStyle';
import EyeOpenIcon from '../../Common/Icon/EyeOpen';
import EyeClosedIcon from '../../Common/Icon/EyeClosed';
import CloseIcon from '@mui/icons-material/Close';
import EmailVerificationModal from '../../Modals/EmailVerificationModal';
import Axios from 'axios';
import BaseFrame from '../../Common/Modal/BaseFrame';
import ResetPasswordForm from '../../ResetPasswordForm/ResetPasswordForm';

function SignInForm(props) {
    const [isVerificationModalVisible, setIsVerificationModalVisible] = useState(false);
    const [isSuspendedModalVisible, setIsSuspendedModalVisible] = useState(false);
    const [isResetPasswordVisible, setIsResetPasswordVisible] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [unVerifiedEmail, setUnVerifiedEmail] = useState(null);
    const [emailError, setEmailError] = useState(null);
    const [passwordError, setPasswordError] = useState(null);
    const [rememberEmail, setRememberEmail] = useState(false);

    // call remembered email
    useEffect(() => {
        if (localStorage.getItem('REMEMBER_ME')) {
            const email = localStorage.getItem('REMEMBER_ME');
            setRememberEmail(true);
            setEmail(email);
        }
    }, []);

    const handlePassword = event => {
        setPassword(event.target.value);
        setPasswordError('');
    };

    const handleShowPassword = () => {
        setShowPassword(!showPassword);
    };

    const handleEmail = event => {
        setEmail(event.target.value);
        setEmailError('');
    };

    const handleCheckBox = () => {
        setRememberEmail(!rememberEmail);
    };

    const handleVerificationModalClose = () => {
        setIsVerificationModalVisible(false);
    };

    const handleSuspendedModalClose = () => {
        setIsSuspendedModalVisible(false);
    };

    const handleResetPasswordModalOpen = () => {
        setIsResetPasswordVisible(true);
    };

    const handleResetPasswordModalClose = () => {
        setIsResetPasswordVisible(false);
    };

    const handleSubmit = async event => {
        // event.preventDefault();

        const ipAddress = await Axios.get('https://api.ipify.org');
        if (email && password) {
            const formData = {
                email: email.toLowerCase().trim(),
                password: password.trim(),
                module_id: '317fc55a-2a0c-4d57-8619-91137e664c48',
                ip_address: ipAddress.data,
                mac_address: null,
            };

            const request = await Axios.put('/api/login', formData);
            const { is_success, message, token } = request.data;
            if (is_success) {
                localStorage.setItem('__ZINNOHUB_TOKEN__', token);
                if (rememberEmail === true) {
                    localStorage.setItem('REMEMBER_ME', email);
                } else {
                    localStorage.setItem('REMEMBER_ME', '');
                }
                window.location.href = '/';
            } else {
                if (message === 'Email is not verified') {
                    setIsVerificationModalVisible(true);
                    setUnVerifiedEmail(email);
                } else if (message === 'Your account has been suspended') {
                    setIsSuspendedModalVisible(true);
                } else if (message === 'Accessible module and connected module does not match') {
                    this.setState({
                        isNoModuleModalVisible: true,
                    });
                }
                if (message.includes('Email')) {
                    setEmailError(message);
                    console.log(message);
                } else {
                    setPasswordError(message);
                    console.log(message);
                }
            }
        } else {
            if (email.length === 0) {
                setEmailError('Email is required');
            }
            if (password.length === 0) {
                setPasswordError('Password is required');
            }
        }
    };

    const renderContents = (
        <article>
            <Typography variant="h5">Account Suspended</Typography>
            <Typography>
                Your access to zinnoHUB has been denied because your administrator has suspended
                your account. Please contact the system administrator.
            </Typography>
        </article>
    );

    const renderButton = (
        <article>
            <ButtonBaseFrame
                onClick={handleSuspendedModalClose}
                icon={<CloseIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.GRAY}
                loadingPosition="start"
                title="Close"
            />
        </article>
    );

    // const renderPasswordAdornment = (
    //     <InputAdornment position="end">
    //         <IconButton aria-label="toggle password visibility">
    //             <EyeOpenIcon color={ColorTypes.DARKGRAY} />
    //         </IconButton>
    //     </InputAdornment>
    // );

    const renderPasswordAdornment = (
        <InputAdornment position="end">
            <IconButton aria-label="toggle password visibility" onClick={handleShowPassword}>
                {showPassword ? (
                    <EyeClosedIcon color={ColorTypes.DARKGRAY} />
                ) : (
                    <EyeOpenIcon color={ColorTypes.DARKGRAY} />
                )}
            </IconButton>
        </InputAdornment>
    );

    return (
        <div
            className="SignInForm"
            onKeyPress={e => {
                if (e.key === 'Enter') {
                    handleSubmit();
                }
            }}
        >
            <FormControl fullWidth required>
                <FormLabel style={FormLabelStyle}>Email address</FormLabel>
                <TextField
                    // sx={{ marginBottom: '2rem' }}
                    value={email}
                    onChange={handleEmail}
                    variant="outlined"
                    type={'email'}
                    label="Email address"
                    helperText={
                        emailError
                            ? emailError
                            : null || (email && email.length === 0)
                            ? 'Email is required'
                            : null
                    }
                    error={emailError ? true : false}
                />
            </FormControl>
            <FormControl fullWidth required>
                <FormLabel style={FormLabelStyle}>Password</FormLabel>
                <TextField
                    // sx={{ marginBottom: '1.5rem' }}
                    variant="outlined"
                    value={password}
                    onChange={handlePassword}
                    label="Password"
                    helperText={passwordError ? passwordError : null}
                    error={passwordError ? true : false}
                    type={showPassword ? 'text' : 'password'}
                    InputProps={{
                        endAdornment: renderPasswordAdornment,
                    }}
                />
            </FormControl>
            <FormControlLabel
                sx={{ margin: '0 0 1rem 0' }}
                control={<Checkbox checked={rememberEmail} onChange={handleCheckBox} />}
                label="Remember me"
            />

            <div className="ForgotPassword">
                <span onClick={handleResetPasswordModalOpen}>Forgot password?</span>
            </div>
            <BaseFrame
                title="Reset Password"
                contents={<ResetPasswordForm onCancel={handleResetPasswordModalClose} />}
                visible={isResetPasswordVisible}
            />
            <ButtonBaseFrame
                title="Sign in"
                loadingPosition="start"
                isLoading={false}
                onClick={handleSubmit}
                colorType={ColorTypes.BLUE}
                width="100%"
                height="56px"
            />

            <EmailVerificationModal
                isVisible={isVerificationModalVisible}
                unVerifiedEmail={unVerifiedEmail}
                onCancel={handleVerificationModalClose}
            />
            <BaseFrame
                visible={isSuspendedModalVisible}
                title="Account Suspended"
                contents={renderContents}
                action={renderButton}
            />
            <BaseFrame title="Terms of use" />
            {/* <Modal
                    title="Permission Denied"
                    onOk={this.handleNoModuleModalClose}
                    onCancel={this.handleNoModuleModalClose}
                    okButtonProps={{ icon: 'check' }}
                    okText="Ok"
                    cancelText="Close"
                    cancelButtonProps={{ icon: 'close' }}
                    visible={this.state.isNoModuleModalVisible}
                >
                    <Typography>
                        You do not have permission to access zinnoHUB. Please contact the system
                        administrator.
                    </Typography>
                </Modal>
                 */}
        </div>
    );
}

export default SignInForm;
