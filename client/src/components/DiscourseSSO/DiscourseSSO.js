// Discourse community 로그인 창
/* eslint-disable */
import React, { Component } from 'react';
import axios from 'axios';
import { Button, Form, Icon, Input, Typography } from 'antd';
import EmailVerificationModal from '../Modals/EmailVerificationModal';
import styles from './DiscourseSSO.module.css';

const FIELDS = [
    { icon: 'mail', name: 'email', placeholder: 'Email' },
    { icon: 'lock', name: 'password', placeholder: 'Password' },
];

class DiscourseSSO extends Component {
    constructor(props) {
        super(props);
        this.state = {
            emailError: null,
            passwordError: null,
            isModalVisible: false,
            isSubmitting: false,
            unVerifiedEmail: null,
        };
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleModalClose = this.handleModalClose.bind(this);
        this.handleRedirect = this.handleRedirect.bind(this);
        this.resetFieldError = this.resetFieldError.bind(this);
    }

    componentWillUnmount() {
        this.setState({ isSubmitting: false });
    }

    handleFormSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields(async (err, value) => {
            if (!err) {
                this.setState({ isSubmitting: true });
                const { email, password } = value;
                const formData = {
                    ...value,
                    email: email.toLowerCase().trim(),
                    password: password.trim(),
                    sso: this.props.location.search.split('sso=')[1],
                };

                if (!formData.sso) {
                    this.setState({ isSubmitting: false });
                    return message.error('Required paremeters are not provided.');
                }

                // Discourse SSO 요청
                const request = await axios.post('/api/discourse_sso', formData);
                const { is_success, sso, sig, message, is_email_auth } = request.data;
                if (is_success) {
                    // 인증된 이메일인 경우 discourse community로 redirect
                    if (is_email_auth) {
                        window.location.href = `http://localhost:3000/session/sso_login?sso=${sso}&sig=${sig}`;
                    } else {
                        this.setState({
                            isModalVisible: true,
                            isSubmitting: false,
                            unVerifiedEmail: email,
                        });
                    }
                } else {
                    if (message.includes('Email')) {
                        this.setState({ emailError: message });
                    } else {
                        this.setState({ passwordError: message });
                    }
                }
            }
        });
    }

    handleModalClose() {
        this.setState({ isModalVisible: false });
    }

    handleRedirect() {
        return this.props.history.push('/');
    }

    resetFieldError(e) {
        this.setState({ [`${e.target.name}Error`]: null });
    }

    renderFormItem() {
        const { getFieldDecorator, getFieldError } = this.props.form;

        return FIELDS.map(({ icon, name, placeholder }) => (
            <Form.Item
                hasFeedback
                help={this.state[`${name}Error`] || getFieldError(name)}
                key={name}
                validateStatus={this.state[`${name}Error`] || getFieldError(name) ? 'error' : ''}
            >
                {getFieldDecorator(name, {
                    rules: [{ required: true, message: `${placeholder} is required` }],
                })(
                    <Input
                        autoComplete="off"
                        className={styles.Input}
                        name={name}
                        onChange={this.resetFieldError}
                        onFocus={e => e.target.select()}
                        placeholder={placeholder}
                        prefix={<Icon type={icon} />}
                        type={name}
                    />,
                )}
            </Form.Item>
        ));
    }

    render() {
        return (
            <div className={styles.Container}>
                <div>
                    <Typography>Log In to Intellian's Community</Typography>
                    <Form onSubmit={this.handleFormSubmit}>
                        {this.renderFormItem()}
                        <Form.Item>
                            <Button
                                block
                                htmlType="submit"
                                icon="login"
                                loading={this.state.isSubmitting}
                                type="primary"
                            >
                                Log in
                            </Button>
                        </Form.Item>
                        <EmailVerificationModal
                            isVisible={this.state.isModalVisible}
                            unVerifiedEmail={this.state.unVerifiedEmail}
                            onCancel={this.handleModalClose}
                        />
                    </Form>
                    <Button
                        block
                        ghost
                        icon="user-add"
                        type="primary"
                        onClick={this.handleRedirect}
                    >
                        Sign Up
                    </Button>
                </div>
            </div>
        );
    }
}

export default Form.create({ name: 'login' })(DiscourseSSO);
