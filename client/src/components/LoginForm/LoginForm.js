// import React, { Component } from 'react';
// import axios from 'axios';
// import { Button, Form, Icon, Input, Modal, Typography } from 'antd';
// import EmailVerificationModal from '../Modals/EmailVerificationModal';
// import styles from './LoginForm.module.css';

// const FIELDS = [
//     { icon: 'mail', name: 'email', placeholder: 'Email' },
//     { icon: 'lock', name: 'password', placeholder: 'Password' },
// ];

// class LoginForm extends Component {
//     constructor(props) {
//         super(props);
//         this.state = {
//             emailError: null,
//             passwordError: null,
//             isSuspendedModalVisible: false,
//             isVerificationModalVisible: false,
//             isSubmitting: false,
//             unVerifiedEmail: null,
//         };
//         this.handleFormSubmit = this.handleFormSubmit.bind(this);
//         this.handleSuspendedModalClose = this.handleSuspendedModalClose.bind(this);
//         this.handleNoModuleModalClose = this.handleNoModuleModalClose.bind(this);
//         this.handleVerificationModalClose = this.handleVerificationModalClose.bind(this);
//         this.resetFieldError = this.resetFieldError.bind(this);
//     }

//     componentWillUnmount() {
//         this.setState({ isSubmitting: false });
//     }

//     handleFormSubmit(e) {
//         e.preventDefault();
//         this.props.form.validateFields(async (err, value) => {
//             if (!err) {
//                 this.setState({ isSubmitting: true });
//                 const { email, password } = value;

//                 // 현재 로그인한 기기의 ip 주소 요청
//                 const ipAddress = await axios.get('https://api.ipify.org');
//                 const formData = {
//                     email: email.toLowerCase().trim(),
//                     password: password.trim(),
//                     module_id: '317fc55a-2a0c-4d57-8619-91137e664c48',
//                     ip_address: ipAddress.data,
//                     mac_address: null,
//                 };
//                 const request = await axios.put('/api/login', formData);
//                 const { is_success, message, token } = request.data;
//                 if (is_success) {
//                     localStorage.setItem('__ZINNOHUB_TOKEN__', token);
//                     window.location.href = '/';
//                 } else {
//                     if (message === 'Email is not verified') {
//                         this.setState({
//                             isVerificationModalVisible: true,
//                             unVerifiedEmail: email,
//                         });
//                     } else if (message === 'Your account has been suspended') {
//                         this.setState({
//                             isSuspendedModalVisible: true,
//                         });
//                     } else if (
//                         message === 'Accessible module and connected module does not match'
//                     ) {
//                         this.setState({
//                             isNoModuleModalVisible: true,
//                         });
//                     }
//                     if (message.includes('Email')) {
//                         this.setState({ emailError: message });
//                     } else {
//                         this.setState({ passwordError: message });
//                     }
//                 }
//                 this.setState({ isSubmitting: false });
//             }
//         });
//     }

//     handleVerificationModalClose() {
//         this.setState({ isVerificationModalVisible: false });
//     }

//     handleSuspendedModalClose() {
//         this.setState({ isSuspendedModalVisible: false });
//     }

//     handleNoModuleModalClose() {
//         this.setState({ isNoModuleModalVisible: false });
//     }

//     resetFieldError(e) {
//         this.setState({ [`${e.target.name}Error`]: null });
//     }

//     renderFormItem() {
//         const { getFieldDecorator, getFieldError } = this.props.form;

//         return FIELDS.map(({ icon, name, placeholder }) => (
//             <Form.Item
//                 hasFeedback
//                 help={this.state[`${name}Error`] || getFieldError(name)}
//                 key={name}
//                 validateStatus={this.state[`${name}Error`] || getFieldError(name) ? 'error' : ''}
//             >
//                 {getFieldDecorator(name, {
//                     rules: [{ required: true, message: `${placeholder} is required` }],
//                 })(
//                     <Input
//                         autoComplete="off"
//                         className={styles.Input}
//                         name={name}
//                         onChange={this.resetFieldError}
//                         onFocus={e => e.target.select()}
//                         placeholder={placeholder}
//                         prefix={<Icon type={icon} />}
//                         type={name}
//                     />,
//                 )}
//             </Form.Item>
//         ));
//     }

//     render() {
//         return (
//             <Form onSubmit={this.handleFormSubmit}>
//                 {this.renderFormItem()}
//                 <Form.Item>
//                     <Button
//                         block
//                         htmlType="submit"
//                         icon="login"
//                         loading={this.state.isSubmitting}
//                         type="primary"
//                     >
//                         Log in
//                     </Button>
//                 </Form.Item>
//                 <EmailVerificationModal
//                     isVisible={this.state.isVerificationModalVisible}
//                     unVerifiedEmail={this.state.unVerifiedEmail}
//                     onCancel={this.handleVerificationModalClose}
//                 />
//                 <Modal
//                     title="Account Suspended"
//                     onOk={this.handleSuspendedModalClose}
//                     onCancel={this.handleSuspendedModalClose}
//                     okButtonProps={{ icon: 'check' }}
//                     okText="Ok"
//                     cancelText="Close"
//                     cancelButtonProps={{ icon: 'close' }}
//                     visible={this.state.isSuspendedModalVisible}
//                 >
//                     <Typography>
//                         Your access to zinnoHUB has been denied because your administrator has
//                         suspended your account. Please contact the system administrator.
//                     </Typography>
//                 </Modal>
//                 <Modal
//                     title="Permission Denied"
//                     onOk={this.handleNoModuleModalClose}
//                     onCancel={this.handleNoModuleModalClose}
//                     okButtonProps={{ icon: 'check' }}
//                     okText="Ok"
//                     cancelText="Close"
//                     cancelButtonProps={{ icon: 'close' }}
//                     visible={this.state.isNoModuleModalVisible}
//                 >
//                     <Typography>
//                         You do not have permission to access zinnoHUB. Please contact the system
//                         administrator.
//                     </Typography>
//                 </Modal>
//                 <Modal
//                     title="Reset Password"
//                     onOk={this.handleResetPasswordModalOk}
//                     onCancel={this.handleResetPasswordModalCancel}
//                     okButtonProps={{
//                         icon: 'mail',
//                         loading: this.state.isSending,
//                     }}
//                     okText="Yes"
//                     cancelText="No"
//                     cancelButtonProps={{ icon: 'close' }}
//                     visible={this.state.isResetPasswordModalVisible}
//                 ></Modal>
//             </Form>
//         );
//     }
// }

// export default Form.create({ name: 'login' })(LoginForm);
