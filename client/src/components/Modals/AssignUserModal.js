import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Modal, Select, notification } from 'antd';
import {
    addUserToGroup,
    // fetchUsersList,
    // fetchAssignUserCompanyUsers,
    // fetchAssignUserDomainUser,
} from '../../actions';
import { authorizeRequest } from '../../components/utils/token';
import styles from './Modals.module.css';

const { Option } = Select;

class AssignUserModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isSubmitting: false,
            email: '',
        };
        this.handleAssignUser = this.handleAssignUser.bind(this);
        this.handleInputChange = this.handleInputChange.bind(this);
        this.handleInputSearch = this.handleInputSearch.bind(this);
    }

    async handleAssignUser() {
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
            email: this.state.email,
            group_id: this.props.groups.selected_group_item,
        };
        const request = await axios.post('/api/user_group', formData, authorizeRequest());
        const { is_success, users, message } = request.data;
        if (is_success) {
            this.props.addUserToGroup(users);
            notification.success({
                message: 'User has been successfully added to the group',
            });
        } else {
            if (request.data.message) {
                this.setState({ isSubmitting: false });
                notification.error({ message: message });
            }
        }
        this.props.onCancel();
        this.setState({ email: '', isSubmitting: false });
    }

    handleInputChange(value) {
        this.setState({ email: value });
    }

    handleInputSearch(value) {
        if (value !== null && value.length >= 2) {
            // if (/\S+@\S+\.\S+/.test(value)) {
            //     this.props.fetchAssignUserDomainUser(value);
            // } else {
            //     this.props.fetchAssignUserCompanyUsers(this.props.assignUsers.company_id, value);
            // }
        }
    }

    render() {
        return (
            <Modal
                destroyOnClose
                okText="Add"
                okButtonProps={{
                    icon: 'plus',
                    loading: this.state.isSubmitting,
                    type: 'primary',
                }}
                cancelText="Cancel"
                cancelButtonProps={{ icon: 'close' }}
                title="Assign User"
                visible={this.props.visible}
                onCancel={this.props.onCancel}
                onOk={this.handleAssignUser}
            >
                <div>
                    <Select
                        showSearch
                        autoFocus
                        className={styles.AddUserInput}
                        disabled={this.props.assignUsers?.is_fetching}
                        loading={this.props.assignUsers?.is_fetching}
                        placeholder={
                            this.props.assignUsers?.is_fetching
                                ? 'Please wait while fetching users list...'
                                : 'Enter an email'
                        }
                        onChange={this.handleInputChange}
                        onSearch={this.handleInputSearch}
                    >
                        {this.props.assignUsers?.users_data !== null &&
                            this.props.assignUsers?.users_data.map(({ id, email }) => (
                                <Option key={id} value={email}>
                                    {email}
                                </Option>
                            ))}
                    </Select>
                </div>
            </Modal>
        );
    }
}

function mapStateToProps({ current_user, groups, assignUsers }) {
    return {
        current_user,
        groups,
        assignUsers,
    };
}

export default connect(mapStateToProps, {
    addUserToGroup,
    // fetchUsersList,
    // fetchAssignUserCompanyUsers,
    // fetchAssignUserDomainUser,
})(AssignUserModal);
