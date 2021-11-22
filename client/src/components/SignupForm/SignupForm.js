import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button, Form, Input, Typography, notification } from 'antd';
import styles from './SignupForm.module.css';
import { sendMessageToCSharp } from '../../utils/vuplex';
import EmailVerificationModal from '../Modals/EmailVerificationModal';

const FIELDS = [
    { type: 'email', placeholder: 'Email', name: 'email' },
    { type: 'password', placeholder: 'Password', name: 'password' },
    { type: 'password', placeholder: 'Repeat password', name: 'repeat-password' },
    { type: 'text', placeholder: 'First Name', name: 'first_name' },
    { type: 'text', placeholder: 'Last Name', name: 'last_name' },
];

const { Text } = Typography;

class SignupForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            errorMsg: null,
            isSubmitting: false,
            isUploading: false,
            file: null,
            imagePreviewUrl: null,
            uploadProgress: 0,
            verificationModalVisible: false,
            unVerifiedEmail: null,
        };
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handlePasswordValidation = this.handlePasswordValidation.bind(this);
        this.resetFieldError = this.resetFieldError.bind(this);
        this.onCancel = this.onCancel.bind(this);
        this.handleEmailModalClose = this.handleEmailModalClose.bind(this);
    }

    componentWillUnmount() {
        this.setState({ isSubmitting: false });
    }

    onCancel() {
        if (window.vuplex) {
            sendMessageToCSharp('signup', 'closed');
        } else {
            this.props.onCancel();
        }
    }

    handleEmailModalClose() {
        sendMessageToCSharp('signup', 'closed');
        this.setState({ verificationModalVisible: false });
    }

    handleFormSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields(async (err, value) => {
            if (!err) {
                this.setState({ isSubmitting: true });
                const { email, password, first_name, last_name } = value;
                const formData = {
                    email: email.toLowerCase().trim(),
                    password: password.trim(),
                    first_name: first_name.trim(),
                    last_name: last_name.trim(),
                };

                try {
                    const request = await axios.post('/api/signup', formData);
                    const { is_success, message } = request.data;

                    if(is_success){
                        await axios.post('/api/request_verification', {
                            email: formData.email,
                            first_name: formData.first_name,
                        });
                        this.setState({ isSubmitting: false });
                        if (this.props.isFromModal) {
                            this.props.onUserCreate(formData.email);
                        }
                        this.setState({ verificationModalVisible: true });
                    }
                    else{
                        notification.error({
                            message: 'Account could not be created',
                            description: 'There was an error while trying to create a new account',
                        });
                        return this.setState({
                            errorMsg: message,
                            isSubmitting: false,
                        });
                    }
                } catch (err) {
                    this.setState({ isSubmitting: false });
                }
            }
        });
    }

    handlePasswordValidation(_rule, value, callback) {
        if (value && value !== this.props.form.getFieldValue('password')) {
            callback('Please match the passwords');
        } else {
            callback();
        }
    }

    resetFieldError() {
        this.setState({ errorMsg: null });
    }

    renderInputFields() {
        const { getFieldDecorator, getFieldError } = this.props.form;

        return FIELDS.map(({ type, placeholder, name }) => (
            <Form.Item
                hasFeedback
                help={
                    name === 'email'
                        ? this.state.errorMsg || getFieldError(name)
                        : getFieldError(name)
                }
                key={name}
                validateStatus={
                    name === 'email' && this.state.errorMsg
                        ? 'error'
                        : getFieldError(name)
                        ? 'error'
                        : ''
                }
            >
                {getFieldDecorator(name, {
                    rules: [
                        { required: true, min: name === 'password' && 6, whitespace: true },
                        {
                            validator: name === 'repeat-password' && this.handlePasswordValidation,
                        },
                    ],
                })(
                    <Input
                        autoComplete="off"
                        className={this.props.isFromModal ? styles.Input : ''}
                        onChange={name === 'email' && this.resetFieldError}
                        onFocus={e => e.target.select()}
                        placeholder={placeholder}
                        type={type}
                    />,
                )}
            </Form.Item>
        ));
    }

    renderLogo() {
        return (
            <React.Fragment>
                <a href="/">
                    <img alt="logo" src="/icon/logo_zinnotech.png" className={styles.Logo} />
                </a>
                <Text strong className={styles.Header}>
                    Make Workforce Smarter
                </Text>
            </React.Fragment>
        );
    }

    render() {
        return (
            <div className={styles.FormContainer}>
                {/* {!this.props.isFromModal && this.renderLogo()} */}
                <Form onSubmit={this.handleFormSubmit}>
                    <div>
                        {this.renderInputFields()}
                        <div>
                            <Typography>
                                By signing up, I accept the{' '}
                                <Link to="/policy">
                                    Intellian Cloud Terms of Service and acknowledge the Privacy
                                    Policy
                                </Link>
                                .
                            </Typography>
                        </div>
                        <Form.Item>
                            <Button
                                className={styles.SignupButton}
                                htmlType="submit"
                                icon="user-add"
                                loading={this.state.isSubmitting}
                                type="primary"
                            >
                                Sign Up
                            </Button>
                            <Button icon="close" onClick={this.onCancel}>
                                Cancel
                            </Button>
                        </Form.Item>
                    </div>
                </Form>
                {window.vuplex && <EmailVerificationModal
                    isVisible={this.state.verificationModalVisible}
                    unVerifiedEmail={this.state.unVerifiedEmail}
                    onCancel={this.handleEmailModalClose}
                />}
                
            </div>
        );
    }
}

export default Form.create({ name: 'signup' })(SignupForm);
