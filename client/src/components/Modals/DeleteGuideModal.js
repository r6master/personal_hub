import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, notification, Typography } from 'antd';
import { deleteGuide, resetDeleteGuide } from '../../actions';
import { fetchToken } from '../../utils/token';

const { Text, Title } = Typography;

class DeleteGuideModal extends Component {
    constructor(props) {
        super(props);
        this.state = { isDeleting: false };
        this.handleModalOk = this.handleModalOk.bind(this);
    }

    async handleModalOk() {
        const { data } = this.props.guide;
        this.setState({ isDeleting: true });
        const request = await axios.delete('/api/guide', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { data },
        });
        const { is_success } = request.data;
        if (is_success) {
            this.setState({ isDeleting: false });
            this.props.onOk();
            this.props.deleteGuide(data.id);
            notification.success({ message: 'Guide has been deleted successfully' });
            this.props.resetDeleteGuide();
        } else {
            this.setState({ isDeleting: false });
            this.props.onCancel();
            notification.error({ message: 'Guide could not be deleted' });
        }
    }

    render() {
        const {
            guide: { data },
            visible,
            onCancel,
        } = this.props;

        if (data) {
            return (
                <Modal
                    destroyOnClose
                    closable={false}
                    title="Delete Guide"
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
                    onCancel={onCancel}
                >
                    <Text>
                        <Icon theme="twoTone" twoToneColor="red" type="warning" /> Are you sure you
                        want to delete the following guide? This action is irreversible
                    </Text>
                    <Title level={4}>{data.title}</Title>
                </Modal>
            );
        }

        return null;
    }
}

function mapStateToProps({ guide }) {
    return {
        guide,
    };
}

export default connect(mapStateToProps, { deleteGuide, resetDeleteGuide })(DeleteGuideModal);
