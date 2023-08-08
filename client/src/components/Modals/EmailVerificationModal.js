import React, { Component } from 'react';
import axios from 'axios';
import { Modal, notification, Typography } from 'antd';

const { Text } = Typography;

class EmailVerificationModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isSubmitting: false,
        };
        this.handleClick = this.handleClick.bind(this);
    }

    async handleClick() {
        this.setState({
            isSubmitting: true,
        });
        const request = await axios.post('/api/request_verification', {
            email: this.props.unVerifiedEmail,
            url: window.location.hostname,
        });
        const { is_success } = request.data;
        if (!is_success) {
            this.setState({
                isSubmitting: false,
            });
            return notification.error({
                message: 'Verification email could not be sent due to an unexpected error',
            });
        }
        this.props.onCancel();
        this.setState({
            isSubmitting: false,
        });
        return notification.success({
            message: 'Verification email has been sent to your email',
            description: 'Please check your inbox and/or spam folder',
        });
    }

    render() {
        return (
            <Modal
                centered
                cancelText="Close"
                cancelButtonProps={{
                    ghost: true,
                    type: 'danger',
                    icon: 'close',
                }}
                okButtonProps={{
                    type: 'default',
                    icon: 'mail',
                    loading: this.state.isSubmitting,
                }}
                okText="Resend"
                onCancel={this.props.onCancel}
                onOk={this.handleClick}
                title="Verification email has been sent"
                visible={this.props.isVisible}
            >
                <Text strong>Please verify your email to complete the signup process </Text>{' '}
                <Typography>
                    Verification email has been sent to{' '}
                    <Text strong> {this.props.unVerifiedEmail} </Text>{' '}
                </Typography>{' '}
                <Typography> Please check your inbox and / or spam folder </Typography>{' '}
            </Modal>
        );
    }
}

export default EmailVerificationModal;
