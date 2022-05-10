import React, { useState } from 'react';
import {
    Alert,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    FormHelperText,
    FormLabel,
    TextField,
} from '@mui/material';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrame from '../../Common/Button/BaseFrame';
import axios from 'axios';
import EmailVerificationModal from '../../Modals/EmailVerificationModal';
import { useHistory } from 'react-router';
import { Snackbar } from '@material-ui/core';
import { FormLabelStyle } from '../Style/LandingStyle';
// import { sendMessageToCSharp } from '../../../utils/vuplex';
// import EyeOpenIcon from '../../Common/Icon/EyeOpen';
// import EyeClosedIcon from '../../Common/Icon/EyeClosed';

function SignUpForm(props) {
    const history = useHistory();

    const [password, setPassword] = useState('');
    const [repeatPassword, setRepeatPassword] = useState('');
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [agreement, setAgreement] = useState(false);
    const [verificationModalVisible, setVerificationModalVisible] = useState(null);
    const [unVerifiedEmail, setUnVerifiedEmail] = useState(null);
    // const [showPassword, setShowPassword] = useState(false);

    const [errorMsg, setErrorMsg] = useState(null);
    const [firstNameError, setFirstNameError] = useState(null);
    const [lastNameError, setLastNameError] = useState(null);
    const [emailError, setEmailError] = useState(null);
    const [passwordError, setPasswordError] = useState(null);
    const [repeatPasswordError, setRepeatPasswordError] = useState(null);
    const [agreementError, setAgreementError] = useState(null);
    const [openAlert, setOpenAlert] = useState(false);

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpenAlert(false);
    };

    const handlePassword = e => {
        setPassword(e.target.value);
        setPasswordError('');
    };

    const handleRepeatPassword = e => {
        setRepeatPassword(e.target.value);
        setRepeatPasswordError('');
    };

    const handleEmail = e => {
        setEmail(e.target.value);
        setEmailError('');
    };
    const handleFirstName = e => {
        setFirstName(e.target.value);
        setFirstNameError('');
    };
    const handleLastName = e => {
        setLastName(e.target.value);
        setLastNameError('');
    };

    const handleCheckBox = e => {
        setAgreement(!agreement);
    };

    const handleEmailModalClose = () => {
        // sendMessageToCSharp('signup', 'closed');
        setVerificationModalVisible(false);
        history.push('/');
    };

    const handleFormSubmit = async e => {
        if (email && password && firstName && lastName && agreement === true) {
            const formData = {
                email: email.toLowerCase().trim(),
                password: password.trim(),
                first_name: firstName.trim(),
                last_name: lastName.trim(),
            };

            const request = await axios.post('/api/signup', formData);
            const { is_success, message } = request.data;

            if (is_success) {
                await axios.post('/api/request_verification', {
                    email: formData.email,
                    first_name: formData.first_name,
                });
                setUnVerifiedEmail(email);
                setVerificationModalVisible(true);
            } else {
                setOpenAlert(true);
                return setErrorMsg(message);
            }
        } else {
            if (!firstName) {
                setFirstNameError('First Name is required');
            }
            if (!lastName) {
                setLastNameError('Last Name is required');
            }
            if (!email) {
                setEmailError('Email is required');
            }
            if (!password) {
                setPasswordError('Password is required');
            }
            if (!repeatPassword) {
                setRepeatPasswordError('Confirm password is required');
            }
            if (!agreement) {
                setAgreementError('You need to agree to our terms & conditions');
            }
        }
    };

    const validatePassword = () => {
        if (password && password.length < 6) {
            return true;
        } else if (passwordError) {
            return true;
        }
    };

    const generatePasswordHelper = () => {
        if (password && password.length < 6) {
            return 'Password must be at least 6 characters in length';
        } else if (passwordError) {
            return passwordError;
        }
    };

    const confirmPassword = () => {
        if (password !== repeatPassword) {
            return true;
        } else if (repeatPasswordError) {
            return true;
        }
    };

    const generateRepeatPasswordHelper = () => {
        if (password !== repeatPassword) {
            return 'Please match the password';
        } else if (repeatPasswordError) {
            return repeatPasswordError;
        }
    };

    return (
        <>
            <div
                className="SignUpForm"
                onKeyPress={e => {
                    if (e.key === 'Enter') {
                        handleFormSubmit();
                    }
                }}
            >
                <FormControl fullWidth required>
                    <FormLabel style={FormLabelStyle}>Name</FormLabel>
                    <FormGroup style={{ gap: '.5rem' }}>
                        <TextField
                            fullWidth
                            placeholder="First Name"
                            className="InputPlaceholder"
                            value={firstName}
                            onChange={handleFirstName}
                            error={firstNameError ? true : false}
                            helperText={firstNameError ? firstNameError : null}
                        />
                        <TextField
                            placeholder="Last Name"
                            className="InputPlaceholder"
                            fullWidth
                            sx={{ marginBottom: '1.3rem' }}
                            value={lastName}
                            onChange={handleLastName}
                            error={lastNameError ? true : false}
                            helperText={lastNameError ? lastNameError : null}
                        />
                    </FormGroup>
                </FormControl>

                <FormControl fullWidth required>
                    <FormLabel style={FormLabelStyle}>Email address</FormLabel>
                    <TextField
                        placeholder="Enter email address"
                        className="InputPlaceholder"
                        sx={{ marginBottom: '1.3rem' }}
                        value={email}
                        onChange={handleEmail}
                        type={'email'}
                        helperText={errorMsg ? errorMsg : null || emailError ? emailError : null}
                        error={errorMsg ? true : false || emailError ? true : false}
                    />
                </FormControl>

                <FormControl fullWidth required>
                    <FormLabel style={FormLabelStyle}>Password</FormLabel>
                    <FormGroup style={{ gap: '.5rem' }}>
                        <TextField
                            placeholder="Create password"
                            className="InputPlaceholder"
                            error={validatePassword()}
                            helperText={generatePasswordHelper()}
                            value={password}
                            onChange={handlePassword}
                            type="password"
                            // type={showPassword ? 'text' : 'password'}
                            // InputProps={{ endAdornment: renderAdornment }}
                        />
                        <TextField
                            placeholder="Confirm password"
                            className="InputPlaceholder"
                            sx={{ marginBottom: '1.3rem' }}
                            error={confirmPassword()}
                            helperText={generateRepeatPasswordHelper()}
                            value={repeatPassword}
                            onChange={handleRepeatPassword}
                            type="password"
                            // type={showPassword ? 'text' : 'password'}
                            // InputProps={{ endAdornment: renderAdornment }}
                        />
                    </FormGroup>
                </FormControl>
                <FormControl error={agreementError ? true : false} sx={{ marginBottom: '2rem' }}>
                    <FormControlLabel
                        sx={{ height: '20px' }}
                        control={<Checkbox checked={agreement} onChange={handleCheckBox} />}
                        label="I agree to terms & conditions"
                        className="CheckBox"
                    />
                    <FormHelperText>{agreementError ? agreementError : null}</FormHelperText>
                </FormControl>
                <BaseFrame
                    title="Register Account"
                    isLoading={false}
                    onClick={handleFormSubmit}
                    baseColor={ColorTypes.MAINBLUE}
                    width="100%"
                    height="56px"
                    fontSize="1rem"
                    // loadingPosition="start"
                />
            </div>
            {
                // window.vuplex &&
                <EmailVerificationModal
                    isVisible={verificationModalVisible}
                    unVerifiedEmail={unVerifiedEmail}
                    onCancel={handleEmailModalClose}
                />
            }
            <Snackbar open={openAlert} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity="error" onClose={handleClose}>
                    There was an error while trying to create a new account
                </Alert>
            </Snackbar>
        </>
    );
}

export default SignUpForm;
