import React from 'react';
import { Alert, Checkbox, FormHelperText } from '@mui/material';
import axios from 'axios';
import EmailVerificationModal from '../../Modals/EmailVerificationModal';
import { Snackbar } from '@material-ui/core';
import * as types from '../types';
import ModalBaseFrame from '../../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import TermsOfService from './TermsOfService/TermsOfService';
import { useLocation } from 'react-router';
import { VALIDATE_EMAIL } from '../../../constants/regex';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

const EMAIL = 'Email';
const FIRST_NAME = 'First name';
const LAST_NAME = 'Last name';
const PASSWORD = 'Password';
const PASSWORD_CONFIRM = 'Password Confirm';
const AGREEMENT = 'Agreement';

const SignUp = props => {
    const { onChangePage } = props;
    const {display} = useDisplay()
    const location = useLocation();
    const [agreement, setAgreement] = React.useState(false);
    const [verificationModalVisible, setVerificationModalVisible] = React.useState(null);
    const [unVerifiedEmail, setUnVerifiedEmail] = React.useState(null);
    const [openAlert, setOpenAlert] = React.useState(false);
    const [isOpenWarning, setIsOpenWarning] = React.useState(false);
    const [isOpenTerms, setIsOpenTerms] = React.useState(false);
    const [isNextDisabled, setIsNextDisabled] = React.useState(true);
    const [isInvited, setIsInvited] = React.useState(false);

    const [inputValues, setInputValues] = React.useState({
        Email: '',
        'First name': '',
        'Last name': '',
        Password: '',
        'Password Confirm': '',
    });

    const [errorMessages, setErrorMessages] = React.useState({
        Email: '',
        'First name': '',
        'Last name': '',
        Password: '',
        'Password Confirm': '',
        Agreement: '',
    });

    // call stored email
    React.useEffect(() => {
        if (location.search.company_id) console.log('location.search.company_id');

        //초대받은 경우 초기화
        const params = new URLSearchParams(location.search);
        const company_id = params.get('company_id');
        const email = params.get('email');
        if (company_id && email) {
            setIsInvited(true);
            setInputValues({...inputValues, Email:email});
        }

        return () => {
            setAgreement(false);
            setInputValues({
                Email: '',
                'First name': '',
                'Last name': '',
                Password: '',
                'Password Confirm': '',
            });
            setErrorMessages({
                Email: '',
                'First name': '',
                'Last name': '',
                Password: '',
                'Password Confirm': '',
                Agreement: '',
            });
        };
    }, []);

    // check for password validity
    React.useEffect(() => {
        if (inputValues[PASSWORD] && inputValues[PASSWORD].length < 6) {
            setErrorMessages(errorMessages => {
                return {
                    ...errorMessages,
                    [PASSWORD]: 'Password must be at least 6 characters',
                };
            });
        }

        if (
            inputValues[PASSWORD] !== inputValues[PASSWORD_CONFIRM] &&
            inputValues[PASSWORD_CONFIRM].length !== 0
        ) {
            setErrorMessages(errorMessages => {
                return { ...errorMessages, [PASSWORD_CONFIRM]: 'Please match the passwords.' };
            });
        } else {
            setErrorMessages(errorMessages => {
                return { ...errorMessages, [PASSWORD_CONFIRM]: '' };
            });
        }
    }, [inputValues[PASSWORD], inputValues[PASSWORD_CONFIRM]]);

    React.useEffect(() => {
        let regex = new RegExp(VALIDATE_EMAIL);
        if (inputValues[EMAIL] && !regex.test(inputValues[EMAIL])) {
            setErrorMessages(errorMessages => {
                return { ...errorMessages, [EMAIL]: 'Please enter valid email address.' };
            });
        }
    }, [inputValues[EMAIL]]);

    React.useEffect(() => {
        let flag = true;
        if (!agreement) flag = false;
        for (const [key, value] of Object.entries(inputValues)) {
            if (!value) {
                flag = false;
            }
        }
        for (const [key, value] of Object.entries(errorMessages)) {
            if (value) {
                flag = false;
            }
        }
        setIsNextDisabled(!flag);
    }, [errorMessages, inputValues])

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpenAlert(false);
    };

    const handleInput = (event, option) => {
        setInputValues({
            ...inputValues,
            [option]: event.target.value,
        });
        setErrorMessages({
            ...errorMessages,
            [option]: ``,
        });
    };

    const handleErrorMessage = () => {
        if (!agreement) {
            setErrorMessages(errorMessages => {
                return {
                    ...errorMessages,
                    [AGREEMENT]: 'You must agree to our terms & conditions',
                };
            });
        }

        for (const [key, value] of Object.entries(inputValues)) {
            if (!value) {
                setErrorMessages(errorMessages => {
                    return { ...errorMessages, [key]: `${key} is required` };
                });
            }
        }
    };

    const handleCheckBox = e => {
        setAgreement(!agreement);
        setErrorMessages({ ...errorMessages, [AGREEMENT]: '' });
    };

    const handleEmailModalClose = () => {
        setVerificationModalVisible(false);
        onChangePage(types.PAGE_TYPE.landingPage);
    };

    const handleFormSubmit = async e => {
        if (Object.values(inputValues).includes('') || !agreement) {
            handleErrorMessage();
            return;
        }
        if (errorMessages[PASSWORD] || errorMessages[PASSWORD_CONFIRM]) return;

        const params = new URLSearchParams(location.search);
        let company_id = params.get('company_id');

        const formData = {
            email: inputValues[EMAIL].trim(),
            password: inputValues[PASSWORD].trim(),
            first_name: inputValues[FIRST_NAME].trim(),
            last_name: inputValues[LAST_NAME].trim(),
            company_id: company_id
        };

        const request = await axios.post('/api/signup?company_id='+company_id, formData);
        
        const { is_success } = request.data;

        if (is_success) {
            setIsNextDisabled(true);

            if (company_id) {
                onChangePage(types.PAGE_TYPE.landingPage);
                return
            }

            if (!checkIfDomainExist()) {
                setIsOpenWarning(true);
                return;
            }
            await axios.post('/api/request_verification', {
                email: formData.email,
                first_name: formData.first_name,
                url: window.location.hostname,
            });
            setUnVerifiedEmail(inputValues[EMAIL]);
            setVerificationModalVisible(true);
        } else {
            setOpenAlert(true);
        }
    };

    // TEMP //
    const handleWarningClose = () => {
        setIsOpenWarning(false);
        onChangePage(types.PAGE_TYPE.landingPage);
    };

    const checkIfDomainExist = () => {
        const COMPANY_DOMAIN = JSON.parse(process.env.REACT_APP_COMPANY_DOMAIN);
        const userDomain = inputValues[EMAIL].split('@')[1];
        const isDomainExist = COMPANY_DOMAIN.includes(userDomain);

        return isDomainExist;
    };

    const handleTermsOpen = () => {
        setIsOpenTerms(true);
    };

    const handleTermsClose = () => {
        setIsOpenTerms(false);
    };

    const renderModalContent = (
        <div
            className="SmallTitle"
            style={{ padding: '1rem 2rem', width: '38ch', textAlign: 'center' }}
        >
            Not an authorized organization. Please contact admin for verification
        </div>
    );
    const renderModalAction = (
        <div style={{ margin: '0 2rem 0.5rem 0', width: '80px' }}>
            <ButtonBaseFrame
                baseColor={'#3FA9FF'}
                fontColor={'#fff'}
                title="OK"
                width={'100%'}
                height={'40px'}
                onClick={handleWarningClose}
            />
        </div>
    );

    // //

    return (
        <>
            <a
                className={!isNextDisabled ? 'Headline NextButton' : 'Headline NextButtonDisabled'}
                onClick={handleFormSubmit}
                disabled={isNextDisabled}
            >
                Next
            </a>
            <div className="InputBox">
                <label className="Body2">Name(*)</label>
                <div className="InputBoxRow">
                    <div className="FormHelperTextContainer">
                        <input
                            className="InputText"
                            placeholder="First Name"
                            value={inputValues[FIRST_NAME]}
                            onChange={e => handleInput(e, FIRST_NAME)}
                        ></input>
                        <FormHelperText error={true}>{errorMessages[FIRST_NAME]}</FormHelperText>
                    </div>
                    <div className="FormHelperTextContainer">
                        <input
                            className="InputText"
                            placeholder="Last Name"
                            value={inputValues[LAST_NAME]}
                            onChange={e => handleInput(e, LAST_NAME)}
                        ></input>
                        <FormHelperText error={true}>{errorMessages[LAST_NAME]}</FormHelperText>
                    </div>
                </div>
            </div>
            <div className="InputBox">
                <label className="Body2">Email(*)</label>
                <div className="FormHelperTextContainer">
                    <input
                        disabled={isInvited}
                        className="InputText"
                        placeholder="Enter Your Email"
                        value={inputValues[EMAIL]}
                        onChange={e => handleInput(e, EMAIL)}
                    ></input>
                    <FormHelperText error={true}>{errorMessages[EMAIL]}</FormHelperText>
                </div>
            </div>
            <div className="InputBox">
                <label className="Body2">Password(*)</label>
                <div className="FormHelperTextContainer PasswordMargin">
                    <input
                        className="InputText"
                        placeholder="Create Password"
                        type="password"
                        value={inputValues[PASSWORD]}
                        onChange={e => handleInput(e, PASSWORD)}
                    ></input>
                    <FormHelperText error={true}> {errorMessages[PASSWORD]}</FormHelperText>
                </div>
                <div className="FormHelperTextContainer PasswordMargin">
                    <input
                        className="InputText"
                        placeholder="Re-Type Password"
                        type="password"
                        value={inputValues[PASSWORD_CONFIRM]}
                        onChange={e => handleInput(e, PASSWORD_CONFIRM)}
                    ></input>
                    <FormHelperText error={true}>{errorMessages[PASSWORD_CONFIRM]}</FormHelperText>
                </div>
            </div>
            <div className="OptionBoxPolicy">
                <div className="SignupCheckBox ">
                    <Checkbox
                        checked={agreement}
                        onChange={handleCheckBox}
                        size="small"
                        sx={{ padding: '2px 17px' }}
                    />
                    <span className="Body1">
                        By signing up, you agree with zinnoSPACE's <span className="Policy" onClick={handleTermsOpen}>Terms & Conditions and Privacy Policy</span>.
                    </span>
                </div>
                <FormHelperText error={true}>{errorMessages[AGREEMENT]}</FormHelperText>
            </div>
            {
                <EmailVerificationModal
                    isVisible={verificationModalVisible}
                    unVerifiedEmail={unVerifiedEmail}
                    onCancel={handleEmailModalClose}
                />
            }
            <ModalBaseFrame
                title={'Verification Required'}
                isOpen={isOpenWarning}
                contents={renderModalContent}
                action={renderModalAction}
            />
            <ModalBaseFrame
                title="Terms of Use"
                contents={<TermsOfService closeModal={handleTermsClose} />}
                isOpen={isOpenTerms}
                height={'60%'}
                width={display === 'mobile' ? '100%' : '50%'}
                onClick={handleTermsClose}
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
