import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import {
    Avatar,
    Button,
    Form,
    Icon,
    Input,
    Modal,
    Popconfirm,
    notification,
    Typography,
} from 'antd';
import { setToken, setRefreshToken, checkTokenExpire, fetchToken } from '../../utils/auth';
import { fetchCurrentUserData } from '../../actions';
import AvatarEditorModal from '../Modals/AvatarEditorModal';
import ProfileSecurity from './ProfileSecurity';
import styles from './Style/Profile.css';
import './Style/Profile.css';

const { Text } = Typography;

class Profile extends Component {
    constructor(props) {
        super(props);
        this.state = {
            blob: null,
            isAvatarChanged: false,
            isAvatarEditorModalVisible: false,
            isDeletingAccount: false,
            isHovering: false,
            isSubmitting: false,
            isDeleteModalOpen: false,
            isUpdatePasswordModalOpen: false,
            password: null,
            profileUrl: null,
            repeatPassword: null,
        };
        this.handleSubmit = this.handleSubmit.bind(this);
        this.handleImageDelete = this.handleImageDelete.bind(this);
        this.handleMouseEnter = this.handleMouseEnter.bind(this);
        this.handleMouseLeave = this.handleMouseLeave.bind(this);
        this.handleProfileModalOpen = this.handleProfileModalOpen.bind(this);
        this.handleProfileModalClose = this.handleProfileModalClose.bind(this);
        this.handleProfileModalOk = this.handleProfileModalOk.bind(this);
        this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
        this.handldeDeleteModalClose = this.handldeDeleteModalClose.bind(this);
        this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
        this.handlePasswordChange = this.handlePasswordChange.bind(this);
        this.handleRepeatPasswordChange = this.handleRepeatPasswordChange.bind(this);
        this.handleUpdatePasswordModalOpen = this.handleUpdatePasswordModalOpen.bind(this);
        this.handleUpdatePasswordModalClose = this.handleUpdatePasswordModalClose.bind(this);
    }

    componentDidMount() {
        // 사용자의 profile image가 있을시 이미지 설정
        if (this.props.current_user.data.profile_url) {
            this.setState({
                profileUrl: `${this.props.current_user.data.profile_url}`,
            });
        } else {
            this.setState({ profileUrl: null });
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields(async (err, value) => {
            if (!err) {
                this.setState({ isSubmitting: true });
                const { id, profile_url } = this.props.current_user.data;
                const formData = {
                    ...value,
                    id,
                    profile_url,
                    blob: this.state.blob,
                    is_avatar_changed: this.state.isAvatarChanged,
                };
                console.log(value);
                const request = await axios.put('/api/profile', formData, await checkTokenExpire());
                const { is_success } = request.data;
                if (is_success) {
                    await this.props.fetchCurrentUserData();
                    notification.success({
                        message: 'Your profile has been successfully updated',
                    });
                } else {
                    notification.error({
                        message: 'Changes could not be saved due to an unexpected error',
                    });
                }
                this.props.form.resetFields();
                this.setState({ isAvatarChanged: false, isSubmitting: false });
            }
        });
    }

    handleImageDelete() {
        this.setState({ blob: null, isAvatarChanged: true, profileUrl: null });
    }

    handleMouseEnter() {
        this.setState({ isHovering: true });
    }

    handleMouseLeave() {
        this.setState({ isHovering: false });
    }

    handleProfileModalOpen() {
        this.setState({ isAvatarEditorModalVisible: true });
    }

    handleProfileModalClose() {
        this.setState({ isAvatarEditorModalVisible: false });
    }

    handleDeleteModalOpen() {
        this.setState({ isDeleteModalOpen: true });
    }

    handldeDeleteModalClose() {
        this.setState({ isDeleteModalOpen: false });
    }

    handlePasswordChange({ target }) {
        this.setState({ password: target.value });
    }

    handleRepeatPasswordChange({ target }) {
        this.setState({ repeatPassword: target.value });
    }

    async handleDeleteModalOk() {
        this.setState({ isDeletingAccount: true });
        if (!this.state.password || !this.state.repeatPassword) {
            this.setState({ isDeletingAccount: false });
            return notification.error({
                message: 'Password field empty',
                description: 'Password and/or repeat password field cannot be empty',
            });
        }
        if (this.state.password !== this.state.repeatPassword) {
            notification.error({
                message: 'Password does not match',
                description: 'Please match the password and try again',
            });
        } else {
            const request = await axios.delete('/api/profile', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: {
                    id: this.props.current_user.data.id,
                    password: this.state.password,
                },
            });
            const { is_success, message, description } = request.data;
            const notificationType = is_success ? 'success' : 'error';
            notification[notificationType]({ message, description });
            if (is_success) {
                await axios.get('/api/logout');
                setToken('');
                setRefreshToken('');

                window.location.href = '/';
            } else {
                notification.error({
                    message: 'Account could not be deleted',
                    description: 'There was an error while trying to delete the account',
                });
            }
        }
        this.setState({ isDeletingAccount: false });
    }

    handleProfileModalOk(blob) {
        this.setState({ blob, isAvatarChanged: true, profileUrl: blob });
        this.handleProfileModalClose();
    }

    handleUpdatePasswordModalOpen() {
        this.setState({ isUpdatePasswordModalOpen: true });
    }

    handleUpdatePasswordModalClose() {
        this.setState({ isUpdatePasswordModalOpen: false });
    }

    render() {
        const { getFieldDecorator, isFieldsTouched } = this.props.form;
        const { first_name, last_name, profile_url, email, title, telephone } =
            this.props.current_user.data;

        if (this.props.current_user.data === '') {
            return null;
        }

        return (
            <div className="Container">
                <div>
                    <Avatar
                        className={styles.UserAvatar}
                        icon="user"
                        onMouseEnter={this.handleMouseEnter}
                        onMouseLeave={this.handleMouseLeave}
                        size={200}
                        src={this.state.profileUrl}
                    />
                    <div
                        className={`${this.state.isHovering ? styles.Dimmer : styles.Hidden}`}
                        onMouseEnter={this.handleMouseEnter}
                        onMouseLeave={this.handleMouseLeave}
                    >
                        <div className={styles.UploadButtonContainer}>
                            <Button
                                icon="camera"
                                shape="circle"
                                type="primary"
                                onClick={this.handleProfileModalOpen}
                            />
                            {profile_url && this.state.isHovering && (
                                <Popconfirm
                                    placement="right"
                                    title="Are you sure you want to remove your profile picture?"
                                    onConfirm={this.handleImageDelete}
                                    okText="Yes"
                                    okButtonProps={{ ghost: true, type: 'danger', icon: 'check' }}
                                    cancelText="No"
                                    cancelButtonProps={{ icon: 'close' }}
                                >
                                    <Button icon="delete" shape="circle" type="danger" />
                                </Popconfirm>
                            )}
                        </div>
                    </div>
                </div>
                <div className="ProfileInfo">
                    <Form onSubmit={this.handleSubmit}>
                        <Form.Item label="Email">
                            <Input disabled className={styles.Input} value={email} />
                        </Form.Item>
                        <Form.Item required label="First Name">
                            {getFieldDecorator('first_name', {
                                rules: [{ required: true, message: 'First name is required' }],
                                initialValue: first_name,
                            })(
                                <Input
                                    autoComplete="off"
                                    className={styles.Input}
                                    disabled={
                                        this.props.buttons.find(
                                            ({ feature_id }) => feature_id === 8101,
                                        )
                                            ? false
                                            : true
                                    }
                                />,
                            )}
                        </Form.Item>
                        <Form.Item required label="Last Name">
                            {getFieldDecorator('last_name', {
                                rules: [{ required: true, message: 'Last name is required' }],
                                initialValue: last_name,
                            })(
                                <Input
                                    autoComplete="off"
                                    className={styles.Input}
                                    disabled={
                                        this.props.buttons.find(
                                            ({ feature_id }) => feature_id === 8101,
                                        )
                                            ? false
                                            : true
                                    }
                                />,
                            )}
                        </Form.Item>
                        <Form.Item label="Title">
                            {getFieldDecorator('title', {
                                initialValue: title,
                            })(
                                <Input
                                    autoComplete="off"
                                    className={styles.Input}
                                    disabled={
                                        this.props.buttons.find(
                                            ({ feature_id }) => feature_id === 8101,
                                        )
                                            ? false
                                            : true
                                    }
                                />,
                            )}
                        </Form.Item>
                        <Form.Item label="Telephone">
                            {getFieldDecorator('telephone', {
                                initialValue: telephone,
                            })(
                                <Input
                                    autoComplete="off"
                                    className={styles.Input}
                                    disabled={
                                        this.props.buttons.find(
                                            ({ feature_id }) => feature_id === 8101,
                                        )
                                            ? false
                                            : true
                                    }
                                />,
                            )}
                        </Form.Item>
                        <Button
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 8101) &&
                                (isFieldsTouched() || this.state.isAvatarChanged)
                                    ? false
                                    : true
                            }
                            htmlType="submit"
                            icon="save"
                            type="primary"
                        >
                            Save
                        </Button>
                        <Button
                            className={styles.Button}
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 8103)
                                    ? false
                                    : true
                            }
                            icon="lock"
                            onClick={this.handleUpdatePasswordModalOpen}
                        >
                            Update Password
                        </Button>
                        <Button
                            ghost
                            className={styles.Button}
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 8102)
                                    ? false
                                    : true
                            }
                            icon="delete"
                            type="danger"
                            onClick={this.handleDeleteModalOpen}
                        >
                            Delete My Account
                        </Button>
                    </Form>
                </div>
                <AvatarEditorModal
                    onCancel={this.handleProfileModalClose}
                    onOk={this.handleProfileModalOk}
                    visible={this.state.isAvatarEditorModalVisible}
                    imgSrc={this.props.current_user.data.profile_url}
                    // imgSrc={this.state.profileUrl}
                />
                <Modal
                    destroyOnClose
                    closable={false}
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    onCancel={this.handldeDeleteModalClose}
                    okText="Yes"
                    okButtonProps={{
                        ghost: true,
                        icon: 'check',
                        type: 'danger',
                        loading: this.state.isDeletingAccount,
                    }}
                    onOk={this.handleDeleteModalOk}
                    title="Delete Account"
                    visible={this.state.isDeleteModalOpen}
                >
                    <Text strong type="danger">
                        <Icon theme="twoTone" twoToneColor="red" type="warning" /> Are you sure you
                        want to delete your account? This is a one-way action and is irreversible
                    </Text>
                    <Form.Item label="Password" required>
                        <Input
                            autoComplete="off"
                            className={styles.Input}
                            onChange={this.handlePasswordChange}
                            type="password"
                        />
                    </Form.Item>
                    <Form.Item label="Repeat Password" required>
                        <Input
                            autoComplete="off"
                            className={styles.Input}
                            onChange={this.handleRepeatPasswordChange}
                            type="password"
                        />
                    </Form.Item>
                </Modal>
                <Modal
                    destroyOnClose
                    footer={null}
                    onCancel={this.handleUpdatePasswordModalClose}
                    title="Update Password"
                    visible={this.state.isUpdatePasswordModalOpen}
                >
                    <ProfileSecurity onSuccess={this.handleUpdatePasswordModalClose} />
                </Modal>
            </div>
        );
    }
}

function mapStateToProps({ current_user }) {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
    };
}

export default connect(mapStateToProps, {
    fetchCurrentUserData,
})(Form.create({ name: 'profile-edit' })(Profile));
