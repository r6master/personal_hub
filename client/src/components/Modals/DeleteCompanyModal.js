import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, Typography, notification } from 'antd';
import { fetchToken } from '../../utils/token';
import { fetchCompanyList, resetCompanyData } from '../../actions';

const { Text, Title } = Typography;

class DeleteCompanyModal extends Component {
    constructor(props) {
        super(props);
        this.state = { isDeleting: false };
        this.handleModalOk = this.handleModalOk.bind(this);
    }

    async handleModalOk() {
        const {
            company: { data },
            onOk,
            onCancel,
        } = this.props;
        this.setState({ isDeleting: true });
        const request = await axios.delete('/api/company', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: data.id, logo_url: data.logo_url },
        });
        const { is_success } = request.data;
        if (is_success) {
            this.setState({ isDeleting: false });
            onOk();
            this.props.resetCompanyData();
            this.props.fetchCompanyList(data.type);
            notification.success({
                message: 'Company has been deleted successfully',
            });
        } else {
            this.setState({ isDeleting: false });
            onCancel();
            notification.error({ message: 'Company could not be deleted' });
        }
    }

    render() {
        const {
            company: { data },
            visible,
            onCancel,
        } = this.props;

        if (data) {
            return (
                <Modal
                    destroyOnClose
                    title="Delete Company"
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
                    <Text>
                        <Icon theme="twoTone" twoToneColor="red" type="warning" /> Are you sure you
                        want to delete the following company?
                    </Text>
                    <Title level={4}>{data.name}</Title>
                </Modal>
            );
        }

        return null;
    }
}

function mapStateToProps({ company }) {
    return {
        company,
    };
}

export default connect(mapStateToProps, { fetchCompanyList, resetCompanyData })(DeleteCompanyModal);
