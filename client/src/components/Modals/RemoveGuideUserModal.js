import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, Typography, notification } from 'antd';
import { removeAssignedGuideFromUser, resetIsGuideRemoved } from '../../actions';
import { fetchToken } from '../../utils/token';

const { Text, Title } = Typography;

class RemoveGuideUserModal extends Component {
    constructor(props) {
        super(props);
        this.state = { isDeleting: false };
        this.handleModalOk = this.handleModalOk.bind(this);
    }

    async handleModalOk() {
        this.setState({ isDeleting: true });
        const request = await axios.delete('/api/assign_guide', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: this.props.selectedUserData.id },
        });
        const { is_success } = request.data;
        if (is_success) {
            this.setState({ isDeleting: false });
            this.props.onClose();
            this.props.removeAssignedGuideFromUser(this.props.selectedUserData.id);
            this.props.resetIsGuideRemoved();
            notification.success({
                message: 'Guide has been successfully removed from the user',
            });
        } else {
            this.setState({ isDeleting: false });
            this.props.onClose();
            notification.error({ message: 'Guide could not be removed' });
        }
    }

    render() {
        const { selectedUserData, visible, onClose } = this.props;

        if (selectedUserData) {
            return (
                <Modal
                    destroyOnClose
                    title="Remove Guide From User"
                    okButtonProps={{
                        ghost: true,
                        icon: 'check',
                        type: 'danger',
                        loading: this.state.isDeleting,
                    }}
                    okText="Yes"
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    visible={visible}
                    onOk={this.handleModalOk}
                    onCancel={onClose}
                >
                    <Text>
                        <Icon theme="twoTone" twoToneColor="red" type="warning" /> Are you sure you
                        want to remove this guide from the following user?
                    </Text>
                    <Title level={4}>
                        {selectedUserData.first_name} {selectedUserData.last_name}
                    </Title>
                </Modal>
            );
        }

        return null;
    }
}

export default connect(null, {
    removeAssignedGuideFromUser,
    resetIsGuideRemoved,
})(RemoveGuideUserModal);
