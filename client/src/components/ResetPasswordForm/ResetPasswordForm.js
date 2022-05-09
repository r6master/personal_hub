import React, { Component } from 'react';
import axios from 'axios';
import { Form, Input, Button, notification } from 'antd';
import styles from './ResetPasswordForm.module.css';
import { sendMessageToCSharp } from '../../utils/vuplex';
// import { sendMessageToCSharp, addMessageTypeListener } from '../../utils/vuplex';

class ResetPasswordForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isSubmitting: false,
        };
        this.handlePasswordReset = this.handlePasswordReset.bind(this);
        this.onCancel = this.onCancel.bind(this);
    }

    async handlePasswordReset(e) {
        e.preventDefault();
        this.setState({ isSubmitting: true });
        this.props.form.validateFields(async (err, value) => {
            if (!err) {
                this.setState({ isSubmitting: true });
                const { email, first_name } = value;
                const request = await axios.post('/api/reset_password', {
                    email,
                    first_name,
                });
                if (request.data.message === 'Error: Email not found') {
                    this.setState({ isSubmitting: false });
                    return notification.error({
                        message: 'Email is not found',
                        description: 'Please check your email and try again',
                    });
                }

                if (request.data.message === 'Error: First name does not match') {
                    this.setState({ isSubmitting: false });
                    return notification.error({
                        message: 'Email is not found',
                        description: 'Email associated with your first name is not found',
                    });
                }

                if (window.vuplex) {
                    sendMessageToCSharp('resetpassword', 'closed');
                } else {
                    this.props.onCancel();
                }
                this.setState({ isSubmitting: false });

                if (request.data.is_success) {
                    return notification.success({
                        message: 'Password reset email has been sent to your email',
                        description: 'Please check your inbox and/or spam folder',
                    });
                } else {
                    return notification.error({
                        message: request.data.message,
                    });
                }
            }
            this.setState({ isSubmitting: false });
        });
    }

    onCancel() {
        if (window.vuplex) {
            sendMessageToCSharp('resetpassword', 'closed');
        } else {
            this.props.onCancel();
        }
    }

    render() {
        const { getFieldDecorator } = this.props.form;

        return (
            <div className={window.vuplex ? styles.VuplexContainer : styles.BrowserContainer}>
                <Form className={styles.ResetPasswordForm}>
                    <Form.Item required label="Email">
                        {getFieldDecorator('email', {
                            rules: [{ required: true, whitespace: true }],
                        })(
                            <Input
                                autoComplete="off"
                                type="email"
                                placeholder="Please enter your email"
                            />,
                        )}
                    </Form.Item>
                    <Form.Item required label="First Name">
                        {getFieldDecorator('first_name', {
                            rules: [{ required: true, whitespace: true }],
                        })(<Input autoComplete="off" placeholder="Please enter your first name" />)}
                    </Form.Item>
                    <Form.Item>
                        <Button
                            className={styles.SendButton}
                            htmlType="submit"
                            icon="mail"
                            loading={this.state.isSubmitting}
                            type="primary"
                            onClick={this.handlePasswordReset}
                        >
                            Send
                        </Button>
                        <Button icon="close" onClick={this.onCancel}>
                            Cancel
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        );
    }
}

export default Form.create({ name: 'reset-password' })(ResetPasswordForm);
