import React from 'react';
import EntryPage from './EntryPage';

function LandingPage(props) {
    return (
        // <div>
        //     <img src={props.imgsrc} alt="" />
        // </div>
        <EntryPage children={props.children} imgSrc={props.imgSrc} />
    );
}

export default LandingPage;

// import React, { Component } from 'react';
// import Fade from 'react-fade-in';
// import { Button, Modal, Typography } from 'antd';
// import EmailVerificationModal from '../Modals/EmailVerificationModal';
// import LoginForm from '../LoginForm';
// import SignupForm from '../SignupForm';
// import ResetPasswordForm from '../ResetPasswordForm';
// import ResetPasswordModal from '../Modals/ResetPasswordModal';
// import styles from './LandingPage.module.css';

// const { Text } = Typography;

// class LandingPage extends Component {
//     constructor(props) {
//         super(props);
//         this.state = {
//             isSubmitting: false,
//             resetPasswordModalVisible: false,
//             signupModalVisible: false,
//             verificationModalVisible: false,
//             unVerifiedEmail: null,
//         };
//         this.handleModalOpen = this.handleModalOpen.bind(this);
//         this.handleModalClose = this.handleModalClose.bind(this);
//         this.handleUserCreate = this.handleUserCreate.bind(this);
//         this.handleEmailModalClose = this.handleEmailModalClose.bind(this);
//         this.handlePasswordModalOpen = this.handlePasswordModalOpen.bind(this);
//         this.handlePasswordModalClose = this.handlePasswordModalClose.bind(this);
//     }

//     handleModalOpen() {
//         this.setState({ signupModalVisible: true });
//     }

//     handleModalClose() {
//         this.setState({ signupModalVisible: false });
//     }

//     handleEmailModalClose() {
//         this.setState({ verificationModalVisible: false });
//     }

//     handlePasswordModalOpen() {
//         this.setState({ resetPasswordModalVisible: true });
//     }

//     handlePasswordModalClose() {
//         this.setState({ resetPasswordModalVisible: false });
//     }

//     handleUserCreate(email) {
//         this.setState({
//             signupModalVisible: false,
//             verificationModalVisible: true,
//             unVerifiedEmail: email,
//         });
//     }

//     render() {
//         return (
//             <div className={styles.Container}>
//                 <div className={styles.LandingPageContainer}>
//                     <Fade>
//                         <div className={styles.LogoInputContainer}>
//                             <img
//                                 alt="logo"
//                                 src="/icon/logo_zinnotech.png"
//                                 className={styles.Logo}
//                             />
//                             <Text strong className={styles.Header}>
//                                 Make Workforce Smarter
//                             </Text>
//                             <LoginForm />
//                             <Button
//                                 block
//                                 ghost
//                                 icon="user-add"
//                                 onClick={this.handleModalOpen}
//                                 type="primary"
//                             >
//                                 Sign Up
//                             </Button>
//                             <Text
//                                 className={styles.ForgotPasswordText}
//                                 onClick={this.handlePasswordModalOpen}
//                             >
//                                 Forgot my password
//                             </Text>
//                         </div>
//                     </Fade>
//                 </div>
//                 <Modal
//                     centered
//                     destroyOnClose
//                     closable={false}
//                     footer={null}
//                     title="Create New Account"
//                     visible={this.state.signupModalVisible}
//                     onCancel={this.handleModalClose}
//                 >
//                     <SignupForm
//                         isFromModal={true}
//                         onCancel={this.handleModalClose}
//                         onUserCreate={this.handleUserCreate}
//                     />
//                 </Modal>
//                 <Modal
//                     centered
//                     destroyOnClose
//                     closable={false}
//                     footer={false}
//                     title="Reset Password"
//                     visible={this.state.resetPasswordModalVisible}
//                 >
//                     <ResetPasswordForm
//                         isFromModal={true}
//                         onCancel={this.handlePasswordModalClose}
//                     />
//                 </Modal>
//                 <EmailVerificationModal
//                     isVisible={this.state.verificationModalVisible}
//                     unVerifiedEmail={this.state.unVerifiedEmail}
//                     onCancel={this.handleEmailModalClose}
//                 />
//             </div>
//         );
//     }
// }

// export default LandingPage;
