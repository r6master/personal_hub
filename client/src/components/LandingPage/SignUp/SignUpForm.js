import React, { useState } from 'react';
import Visibility from '@mui/icons-material/Visibility';
import {
    Checkbox,
    FormControlLabel,
    IconButton,
    Input,
    InputAdornment,
    TextField,
} from '@mui/material';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrame from '../../Common/Button/BaseFrame';
import EyeOpenIcon from '../../Common/Icon/EyeOpen';
import axios from 'axios';
import EmailVerificationModal from '../../Modals/EmailVerificationModal';
import { useHistory } from 'react-router';
import { sendMessageToCSharp } from '../../../utils/vuplex';

function SignUpForm(props) {
    const history = useHistory();

    const [password, setPassword] = useState(null);
    const [repeatPassword, setRepeatPassword] = useState(null);
    const [email, setEmail] = useState(null);
    const [firstName, setFirstName] = useState(null);
    const [lastName, setLastName] = useState(null);
    const [agreement, setAgreement] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [verificationModalVisible, setVerificationModalVisible] = useState(null);
    const [unVerifiedEmail, setUnVerifiedEmail] = useState(null);

    const handlePassword = e => {
        setPassword(e.target.value);
    };
    const handleEmail = e => {
        setEmail(e.target.value);
    };
    const handleFirstName = e => {
        setFirstName(e.target.value);
    };
    const handleLastName = e => {
        setLastName(e.target.value);
    };

    const handleCheckBox = e => {
        setAgreement(e.target.value);
    };

    const handleEmailModalClose = () => {
        // sendMessageToCSharp('signup', 'closed');
        setVerificationModalVisible(false);
        history.push('/');
    };

    const handleFormSubmit = async e => {
        e.preventDefault();
        console.log('test');
        const formData = {
            email: email.toLowerCase().trim(),
            password: password.trim(),
            first_name: firstName.trim(),
            last_name: lastName.trim(),
        };

        const request = await axios.post('/api/signup', formData);
        const { is_success, message } = request.data;

        if (is_success) {
            console.log(message, 'success');
            await axios.post('/api/request_verification', {
                email: formData.email,
                first_name: formData.first_name,
            });
            setUnVerifiedEmail(email);
            setVerificationModalVisible(true);
        } else {
            console.log('Account could not be created');
            // alert(message);
            return setErrorMsg(message);
        }
    };

    return (
        <>
            <form className="SignUpForm" onSubmit={handleFormSubmit}>
                <TextField
                    fullWidth
                    required
                    sx={{ marginBottom: '1.5rem' }}
                    variant="outlined"
                    value={firstName}
                    onChange={handleFirstName}
                    label="First Name"
                />
                <TextField
                    fullWidth
                    required
                    sx={{ marginBottom: '1.5rem' }}
                    variant="outlined"
                    value={lastName}
                    onChange={handleLastName}
                    label="Last Name"
                />
                <TextField
                    fullWidth
                    required
                    sx={{ marginBottom: '1.5rem' }}
                    value={email}
                    onChange={handleEmail}
                    variant="outlined"
                    type={'email'}
                    label="Email address"
                    helperText={errorMsg ? errorMsg : null}
                    error={errorMsg ? true : false}
                />
                <TextField
                    fullWidth
                    required
                    sx={{ marginBottom: '1.5rem' }}
                    error={password && password.length < 6 ? true : false}
                    helperText={
                        password && password.length < 6
                            ? 'Password must be at least 6 characters in length'
                            : null
                    }
                    value={password}
                    onChange={handlePassword}
                    variant="outlined"
                    type={'password'}
                    label="Create password"
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton aria-label="toggle password visibility">
                                    {/* <Visibility /> */}
                                    <EyeOpenIcon color={ColorTypes.DARKGRAY} />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
                <FormControlLabel
                    sx={{ marginBottom: '1rem' }}
                    control={<Checkbox onChange={handleCheckBox} required />}
                    label="I agree to terms & conditions"
                />
                <BaseFrame
                    title="Register Account"
                    loadingPosition="start"
                    isLoading={false}
                    // onClick={handleFormSubmit}
                    type={'submit'}
                    colorType={ColorTypes.BLUE}
                    width="100%"
                    height="56px"
                />
            </form>
            {
                <EmailVerificationModal
                    isVisible={verificationModalVisible}
                    unVerifiedEmail={unVerifiedEmail}
                    onCancel={handleEmailModalClose}
                />
            }
        </>
    );
}

export default SignUpForm;
