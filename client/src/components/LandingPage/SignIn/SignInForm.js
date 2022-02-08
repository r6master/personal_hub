import { IconButton, InputAdornment, InputLabel } from '@material-ui/core';
import { Box, Checkbox, FormControlLabel, Link, Modal, TextField, Typography } from '@mui/material';
import React from 'react';
import { useState } from 'react';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import * as ColorTypes from '../../Common/Style/ColorType';
import { LinkStyle } from '../Style/LandingStyle';
import EyeOpenIcon from '../../Common/Icon/EyeOpen';
import CloseIcon from '@mui/icons-material/Close';
import EmailVerificationModal from '../../Modals/EmailVerificationModal';
import Axios from 'axios';
import BaseFrame from '../../Common/Modal/BaseFrame';

function SignInForm(props) {
    const [isVerificationModalVisible, setIsVerificationModalVisible] = useState(false);
    const [isSuspendedModalVisible, setIsSuspendedModalVisible] = useState(false);
    const [password, setPassword] = useState(null);
    const [email, setEmail] = useState(null);
    const [unVerifiedEmail, setUnVerifiedEmail] = useState(null);
    const [emailError, setEmailError] = useState(null);
    const [passwordError, setPasswordError] = useState(null);

    const handlePassword = event => {
        setPassword(event.target.value);
    };

    const handleEmail = event => {
        setEmail(event.target.value);
    };

    const handleVerificationModalClose = () => {
        setIsVerificationModalVisible(false);
    };

    const handleSuspendedModalClose = () => {
        setIsSuspendedModalVisible(false);
    };

    const handleSubmit = async event => {
        event.preventDefault();
        console.log('signin');

        const ipAddress = await Axios.get('https://api.ipify.org');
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

    return (
        <form className="LoginForm" onSubmit={handleSubmit}>
            <TextField
                fullWidth
                required
                sx={{ marginBottom: '1.5rem' }}
                value={email}
                onChange={handleEmail}
                variant="outlined"
                type={'email'}
                label="Email address"
                helperText={emailError ? emailError : null}
                error={emailError ? true : false}
            />
            <TextField
                fullWidth
                sx={{ marginBottom: '1.5rem' }}
                required
                variant="outlined"
                type={'password'}
                value={password}
                onChange={handlePassword}
                label="Password"
                helperText={passwordError ? passwordError : null}
                error={passwordError ? true : false}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton aria-label="toggle password visibility">
                                <EyeOpenIcon color={ColorTypes.DARKGRAY} />
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
            />
            <FormControlLabel
                sx={{ margin: '0 0 1rem 0' }}
                control={<Checkbox />}
                label="Remember me"
            />
            <Link style={LinkStyle} underline="hover">
                Forgot password?
            </Link>
            <ButtonBaseFrame
                title="Sign in"
                loadingPosition="start"
                isLoading={false}
                type={'submit'}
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
                <Modal
                    title="Reset Password"
                    onOk={this.handleResetPasswordModalOk}
                    onCancel={this.handleResetPasswordModalCancel}
                    okButtonProps={{
                        icon: 'mail',
                        loading: this.state.isSending,
                    }}
                    okText="Yes"
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    visible={this.state.isResetPasswordModalVisible}
                ></Modal> */}
        </form>
    );
}

export default SignInForm;
