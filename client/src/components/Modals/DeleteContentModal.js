import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Modal, Typography, notification } from 'antd';
import Preview from '../Preview';
import { deleteResource, resetDeleteResource } from '../../actions';
import { fetchToken } from '../../utils/token';

const { Title } = Typography;

class DeleteContentModal extends Component {
    constructor(props) {
        super(props);
        this.state = { isDeleting: false };
        this.handleModalOk = this.handleModalOk.bind(this);
    }

    async handleModalOk() {
        const { data } = this.props.resource;
        this.setState({ isDeleting: true });
        const request = await axios.delete('/api/resource', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: data.id, url: data.url },
        });
        const { is_success } = request.data;
        if (is_success) {
            this.setState({ isDeleting: false });
            this.props.onOk();
            this.props.deleteResource(data.id);
            notification.success({
                message: 'Resource has been deleted successfully',
            });
            this.props.resetDeleteResource();
        } else {
            this.setState({ isDeleting: false });
            this.props.onCancel();
            notification.error({ message: 'Resource could not be deleted' });
        }
    }

    render() {
        const {
            resource: { data },
            visible,
            onCancel,
        } = this.props;
        if (data) {
            return (
                <Modal
                    destroyOnClose
                    title="Delete Resource"
                    closable={false}
                    visible={visible}
                    okText="Yes"
                    okButtonProps={{
                        ghost: true,
                        icon: 'check',
                        loading: this.state.isDeleting,
                        type: 'danger',
                    }}
                    cancelText="No"
                    cancelButtonProps={{ icon: 'close' }}
                    onOk={this.handleModalOk}
                    onCancel={onCancel}
                >
                    {data.type !== 'pdf' && (
                        <Preview type={data.type} url={data.url} width="20em" />
                    )}
                    <Title level={4}>{data.title}</Title>
                    <Typography>Are you sure you want to delete this resource?</Typography>
                </Modal>
            );
        }

        return null;
    }
}

function mapStateToProps({ resource }) {
    return {
        resource,
    };
}

export default connect(mapStateToProps, {
    deleteResource,
    resetDeleteResource,
})(DeleteContentModal);
