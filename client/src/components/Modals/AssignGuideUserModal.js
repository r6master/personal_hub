import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Form, Modal, Select, notification } from 'antd';
import { assignGuideToUser, fetchUsersList, resetIsGuideAssigned } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

const { Option } = Select;

class AssignGuideUserModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isMultipleReport: false,
            isSubmitting: false,
            email: '',
        };
        this.handleSubmit = this.handleSubmit.bind(this);
        this.handleInputChange = this.handleInputChange.bind(this);
        this.handleSelectChange = this.handleSelectChange.bind(this);
    }

    componentDidMount() {
        if (this.props.current_user.data.is_system_admin) {
            this.props.fetchUsersList();
        }
        if (this.props.current_user.data.is_company_admin) {
            this.props.fetchUsersList(this.props.current_user.data.company_id);
        }
    }

    async handleSubmit() {
        const isValidEmail = /\S+@\S+\.\S+/.test(this.state.email);
        this.setState({ isSubmitting: true });
        if (!this.state.email) {
            this.setState({ isSubmitting: false });
            return notification.warning({ message: 'Email cannot be empty' });
        }

        if (!isValidEmail) {
            this.setState({ isSubmitting: false });
            return notification.warning({
                message: 'Please enter a valid email address',
            });
        }

        const formData = {
            guide_id: this.props.assignable_guide.data.id,
            email: this.state.email,
            is_multiple_report: this.state.isMultipleReport,
            creator_id: this.props.current_user.data.id,
        };

        const request = await axios.post('/api/assign_guide', formData, authorizeRequest());
        const { is_success, guide } = request.data;
        if (is_success) {
            this.props.assignGuideToUser(guide);
            notification.success({
                message: 'Guide has been successfully assigned',
            });
            this.props.resetIsGuideAssigned();
            //FIXME: firebase assign 구현하거나 삭제 할것
            // const newUserRef = firebaseStore.collection('user').doc(guide.receiver_id.toString());
            // await newUserRef.set({ is_online: false });
            // await newUserRef.collection('notification').add({
            //     create_time: Date.now(),
            //     sender_id: this.props.current_user.data.id,
            //     sender_name: `${this.props.current_user.data.first_name} ${this.props.current_user.data.last_name}`,
            //     sender_profile_url: this.props.current_user.data.profile_url,
            //     source_type: 'JOB',
            //     source_id: '',
            //     read_time: null,
            //     read: false,
            //     description: `${this.props.assignable_guide.data.title}`,
            //     title: 'You have a new job',
            // });
        } else {
            notification.error({ message: 'Guide could not be assigned' });
        }
        this.props.onClose();
        this.setState({ email: '', isSubmitting: false });
    }

    handleInputChange(value) {
        this.setState({ email: value });
    }

    handleSelectChange(value) {
        this.setState({ isMultipleReport: value });
    }

    render() {
        return (
            <Modal
                destroyOnClose
                onCancel={this.props.onClose}
                okText="Assign"
                okButtonProps={{
                    icon: 'plus',
                    loading: this.state.isSubmitting,
                    type: 'primary',
                }}
                cancelText="Cancel"
                cancelButtonProps={{ icon: 'close' }}
                title="Assign User"
                visible={this.props.visible}
                onOk={this.handleSubmit}
            >
                <Form>
                    <Form.Item label="Email">
                        <Select
                            showSearch
                            autoFocus
                            className={styles.AddUserInput}
                            disabled={this.props.users.is_fetching}
                            loading={this.props.users.is_fetching}
                            placeholder={
                                this.props.users.is_fetching
                                    ? 'Please wait while fetching users list...'
                                    : 'Enter an email'
                            }
                            onChange={this.handleInputChange}
                        >
                            {this.props.users.data.map(({ id, email }) => (
                                <Option key={id} value={email}>
                                    {email}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item label="Multiple Report?" colon={false}>
                        <Select
                            className={styles.AddUserInput}
                            defaultValue="false"
                            onChange={this.handleSelectChange}
                        >
                            <Option value="true">True</Option>
                            <Option value="false">False</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        );
    }
}

function mapStateToProps({ assignable_guide, current_user, users }) {
    return {
        assignable_guide,
        current_user,
        users,
    };
}

export default connect(mapStateToProps, {
    assignGuideToUser,
    fetchUsersList,
    resetIsGuideAssigned,
})(AssignGuideUserModal);
