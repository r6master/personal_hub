import React, { useState } from 'react';
import { Alert, FormHelperText } from '@mui/material';
import axios from 'axios';
import EmailVerificationModal from '../../Modals/EmailVerificationModal';
import { Snackbar } from '@material-ui/core';
import * as types from '../types';
import BaseFrame from '../../Common/Modal/BaseFrame';

const SignUp = props => {
    const { onChangePage } = props;
    const [password, setPassword] = React.useState('');
    const [repeatPassword, setRepeatPassword] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [firstName, setFirstName] = React.useState('');
    const [lastName, setLastName] = React.useState('');
    const [agreement, setAgreement] = React.useState(false);
    const [verificationModalVisible, setVerificationModalVisible] = React.useState(null);
    const [unVerifiedEmail, setUnVerifiedEmail] = React.useState(null);
    const [errorMsg, setErrorMsg] = React.useState(null);
    const [firstNameError, setFirstNameError] = React.useState(null);
    const [lastNameError, setLastNameError] = React.useState(null);
    const [emailError, setEmailError] = React.useState(null);
    const [passwordError, setPasswordError] = React.useState(null);
    const [repeatPasswordError, setRepeatPasswordError] = React.useState(null);
    const [agreementError, setAgreementError] = React.useState(null);
    const [openAlert, setOpenAlert] = React.useState(false);
    const [isOpenWarning, setIsOpenWarning] = React.useState(false);
    const [isNext, setIsNext] = React.useState(false);

    // call stored email
    React.useEffect(() => {
        return () => {
            setFirstName('');
            setLastName('');
            setEmail('');
            setPassword('');
            setRepeatPassword('');
            setAgreement(false);
        };
    }, []);

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpenAlert(false);
    };

    const handlePassword = e => {
        setPassword(e.target.value);
        setPasswordError('');
        validatePassword();
        setIsNext(true);
    };

    const handleRepeatPassword = e => {
        setRepeatPassword(e.target.value);
        setRepeatPasswordError('');
        confirmPassword();
        setIsNext(true);
    };

    const handleEmail = e => {
        setEmail(e.target.value);
        setEmailError('');
        setIsNext(true);
    };
    const handleFirstName = e => {
        setFirstName(e.target.value);
        setFirstNameError('');
        setIsNext(true);
    };
    const handleLastName = e => {
        setLastName(e.target.value);
        setLastNameError('');
        setIsNext(true);
    };

    const handleCheckBox = e => {
        setAgreement(!agreement);
        setIsNext(true);
    };

    const handleEmailModalClose = () => {
        setVerificationModalVisible(false);
        onChangePage(types.PAGE_TYPE.landingPage);
    };

    const handleFormSubmit = async e => {
        if (email && password && firstName && lastName && agreement === true) {
            const formData = {
                email: email.toLowerCase().trim(),
                password: password.trim(),
                first_name: firstName.trim(),
                last_name: lastName.trim(),
            };

            const userDomain = email.split('@')[1];
            const isDomainExist = types.COMPANY_DOMAIN.includes(userDomain);

            const request = await axios.post('/api/signup', formData);
            const { is_success, message } = request.data;

            if (is_success) {
                if (!isDomainExist) {
                    setIsOpenWarning(!isOpenWarning);
                    return;
                }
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

    const renderContent = (
        <div className="SmallTitle" style={{ padding: '1.5rem 2rem' }}>
            Not an authorized organization, please contact admin for verification
        </div>
    );

    return (
        <>
            <a
                className={isNext ? 'Headline NextButton' : 'Headline NextButtonDisabled'}
                onClick={handleFormSubmit}
                disabled={isNext}
            >
                Next
            </a>
            <div className="InputBox">
                <label className="Body2">Name*</label>
                <div className="InputBoxRow">
                    <div className="FormHelperTextContainer">
                        <input
                            className="InputText"
                            placeholder="First Name"
                            value={firstName}
                            onChange={handleFirstName}
                        ></input>
                        <FormHelperText error={true}>
                            {firstNameError ? firstNameError : null}
                        </FormHelperText>
                    </div>
                    <div className="FormHelperTextContainer">
                        <input
                            className="InputText"
                            placeholder="Last Name"
                            value={lastName}
                            onChange={handleLastName}
                        ></input>
                        <FormHelperText error={true}>
                            {lastNameError ? lastNameError : null}
                        </FormHelperText>
                    </div>
                </div>
            </div>
            <div className="InputBox">
                <label className="Body2">Email*</label>
                <div className="FormHelperTextContainer">
                    <input
                        className="InputText"
                        placeholder="Enter Your Email"
                        value={email}
                        onChange={handleEmail}
                    ></input>
                    <FormHelperText error={true}>
                        {errorMsg ? errorMsg : null || emailError ? emailError : null}
                    </FormHelperText>
                </div>
            </div>
            <div className="InputBox">
                <label className="Body2">Password*</label>
                <div className="FormHelperTextContainer PasswordMargin">
                    <input
                        className="InputText"
                        placeholder="Create Password"
                        type="password"
                        value={password}
                        onChange={handlePassword}
                    ></input>
                    <FormHelperText error={true}>{generatePasswordHelper()}</FormHelperText>
                </div>
                <div className="FormHelperTextContainer PasswordMargin">
                    <input
                        className="InputText"
                        placeholder="Re-Type Password"
                        type="password"
                        value={repeatPassword}
                        onChange={handleRepeatPassword}
                    ></input>
                    <FormHelperText error={true}>{generateRepeatPasswordHelper()}</FormHelperText>
                </div>
            </div>
            <div className="OptionBoxPolicy">
                <div className="FormHelperTextContainer ">
                    <p class="chk_box">
                        <input
                            type="checkbox"
                            id="chk_top"
                            checked={agreement}
                            onChange={handleCheckBox}
                        />
                        <label for="chk_top" className="Body1">
                            I have read and agree to the &nbsp;
                            {<a className="Policy">Privacy Policy</a>}. Our &nbsp;
                            {<a className="Policy">{`Terms & Conditions`}</a>} &nbsp; apply.
                        </label>
                    </p>
                    <FormHelperText error={true}>
                        {agreementError ? agreementError : null}
                    </FormHelperText>
                </div>
            </div>
            {
                <EmailVerificationModal
                    isVisible={verificationModalVisible}
                    unVerifiedEmail={unVerifiedEmail}
                    onCancel={handleEmailModalClose}
                />
            }
            <BaseFrame
                title={'Verification Required'}
                isOpen={isOpenWarning}
                isClose={true}
                contents={renderContent}
                onClick={() => {
                    setIsOpenWarning(!isOpenWarning);
                    onChangePage(types.PAGE_TYPE.landingPage);
                }}
            />
            <Snackbar open={openAlert} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity="error" onClose={handleClose}>
                    There was an error while trying to create a new account
                </Alert>
            </Snackbar>
        </>
    );
};

export default SignUp;
