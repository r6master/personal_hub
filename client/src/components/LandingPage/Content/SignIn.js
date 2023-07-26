import * as React from 'react';
import { FormHelperText } from '@mui/material';
import '../Style/SubContentFrame.css';
import Axios from 'axios';
import { Typography } from '@mui/material';
import EmailVerificationModal from '../../Modals/EmailVerificationModal';
import BaseFrame from '../../Common/Modal/BaseFrame';
import { setToken, setRefreshToken, setMenu } from '../../../utils/auth';
import TermsOfService from './TermsOfService/TermsOfService';
import * as types from '../types';
import * as firebase from '../../../utils/firebaseStore';

const SignIn = props => {
    const { onChangePage } = props;
    const [isVerificationModalVisible, setIsVerificationModalVisible] = React.useState(false);
    const [unVerifiedEmail, setUnVerifiedEmail] = React.useState(null);
    const [email, setEmail] = React.useState('');
    const [rememberEmail, setRememberEmail] = React.useState(false);
    const [emailError, setEmailError] = React.useState(null);
    const [password, setPassword] = React.useState('');
    const [passwordError, setPasswordError] = React.useState(null);
    const [isSuspendedModalVisible, setIsSuspendedModalVisible] = React.useState(false);
    const [isTermsModalVisible, setIsTermsModalVisible] = React.useState(false);

    // call stored email
    React.useEffect(() => {
        if (localStorage.getItem('REMEMBER_ME')) {
            const email = localStorage.getItem('REMEMBER_ME');
            setRememberEmail(true);
            setEmail(email);
        }
        return () => {
            setEmail('');
            setPassword('');
        };
    }, []);

    const handleCheckEmail = value => {
        let regex = new RegExp( /^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i);
        if (value && !regex.test(value)) {
            setEmailError('Please enter valid email address.');
        }
        if (regex.test(value)) {
            setEmailError('');
        }
    }

    const handleModalOpen = () => {
        setIsTermsModalVisible(true);
    };

    const handleModalClose = () => {
        setIsTermsModalVisible(false);
    };

    const handleEmail = event => {
        setEmail(event.target.value);
        setEmailError('');
    };

    const handlePassword = event => {
        setPassword(event.target.value);
        setPasswordError('');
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

    const renderContents = (
        <article style={{ margin: '1rem 3rem' }}>
            <Typography>
                Your access to zinnoSPACE has been denied because your administrator has suspended
                your account. Please contact the system administrator.
            </Typography>
        </article>
    );

    const handleKeyPress = e => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    const handleSubmit = async event => {
        try {
            // const ipAddress = await Axios.get('https://api.ipify.org');
            if (email && password) {
                handleCheckEmail(email);
                const formData = {
                    email: email.toLowerCase().trim(),
                    password: password.trim(),
                    module_name: 'web',
                    // ip_address: ipAddress.data,
                    mac_address: null,
                };

                const request = await Axios.put('/api/login_v2', formData);
                const { is_success, message, token, refresh_token, feature_list } = request.data;
                if (is_success) {
                    setToken(token);
                    setRefreshToken(refresh_token);
                    setMenu(feature_list);

                    //set login status
                    await firebase.setLoginStatus(formData.email, true);

                    if (process.env.REACT_APP_START_TYPE === 'development') {
                        console.log('token saved from signin.js');
                    }

                    if (rememberEmail === true) {
                        localStorage.setItem('REMEMBER_ME', email);
                    } else {
                        localStorage.setItem('REMEMBER_ME', '');
                    }
                    window.location.href = '/';
                } else {
                    if (message.toLowerCase().includes('email')) {
                        setIsVerificationModalVisible(true);
                        setUnVerifiedEmail(email);
                    } else if (message.toLowerCase().includes('suspend')) {
                        setIsSuspendedModalVisible(true);
                    } else if (message === 'Accessible module and connected module does not match') {
                        this.setState({
                            isNoModuleModalVisible: true,
                        });
                    }
                    if (message.includes('Email')) {
                        setEmailError(message);
                        if (process.env.REACT_APP_START_TYPE === 'development') {
                            console.log(message);
                        }
                    } else {
                        setPasswordError(message);
                        if (process.env.REACT_APP_START_TYPE === 'development') {
                            console.log(message);
                        }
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
        } catch (error) {
            console.log(error.message);
        }
    };

    return (
        <>
            <div className="InputBox">
                <label className="Body2">Email</label>
                <input
                    className="InputText"
                    value={email}
                    onChange={handleEmail}
                    onKeyDown={handleKeyPress}
                ></input>
                <FormHelperText error={true}>
                    {emailError
                        ? emailError
                        : null || (email && email.length === 0)
                            ? 'Email is required'
                            : null}
                </FormHelperText>
            </div>
            <div className="InputBox">
                <label className="Body2">Password</label>
                <input
                    className="InputText"
                    type="password"
                    value={password}
                    onChange={handlePassword}
                    onKeyDown={handleKeyPress}
                ></input>
                <FormHelperText error={true}>{passwordError ? passwordError : null}</FormHelperText>
            </div>
            <div className="OptionBox">
                <p className="chk_box">
                    <input type="checkbox" id="chk_top" onChange={handleCheckBox} />
                    <label htmlFor="chk_top" className="Body1">
                        Remember me
                    </label>
                </p>
                <a
                    className="Body1 ChangePageButton"
                    onClick={() => onChangePage(types.PAGE_TYPE.findPassword)}
                >
                    Forgot password?
                </a>
            </div>

            <div className="ButtonBox">
                <button className="Headline" onClick={handleSubmit}>
                    Sign In
                </button>
                <a className="Body1 ChangePageButton" onClick={handleModalOpen}>
                    Terms of use
                </a>
            </div>
            <BaseFrame
                title="Terms of Use"
                contents={<TermsOfService closeModal={handleModalClose} />}
                isOpen={isTermsModalVisible}
                height={'60%'}
                onClick={handleModalClose}
            />
            <EmailVerificationModal
                isVisible={isVerificationModalVisible}
                unVerifiedEmail={unVerifiedEmail}
                onCancel={handleVerificationModalClose}
                closeModal={handleModalClose}
            />
            <BaseFrame
                isOpen={isSuspendedModalVisible}
                onClick={handleSuspendedModalClose}
                title="Account Suspended"
                contents={renderContents}
                width={'550px'}
            />
        </>
    );
};

export default SignIn;
