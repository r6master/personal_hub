import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Icon, Input, Modal, Typography, notification } from 'antd';
import axios from 'axios';
import Loader from '../../Loader';
import {
  addDomain,
  deleteDomain,
  fetchCompanyDomains,
  fetchCompanyList,
  resetDomainList,
} from '../../../actions';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import styles from '../Style/Organization.module.css';
import CompanyFilterDropdown from '../../Common/SelectBox/CompanyFilterDropdown';

const { Text } = Typography;
const cancelButtonProps = { icon: 'close' };

class CompanyDomain extends Component {
    constructor(props) {
        super(props);
        this.state = {
            domain: null,
            id: null,
            isSubmitting: false,
            isVisible: false,
            selectedCompanyId: null,
        };
        this.handleSelect = this.handleSelect.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleModalOpen = this.handleModalOpen.bind(this);
        this.handleModalClose = this.handleModalClose.bind(this);
        this.handleModalOk = this.handleModalOk.bind(this);
    }

    async componentDidMount() {
        const { company_id } = this.props.current_user.data;
        this.props.fetchCompanyDomains(company_id);
        this.setState({ selectedCompanyId: company_id });
    }

    componentWillUnmount() {
        this.props.resetDomainList();
    }

    handleSelect(value) {
        this.props.fetchCompanyDomains(value.id);
        this.setState({ selectedCompanyId: value.id });
    }

    handleModalOpen() {
        this.setState({ isVisible: true });
    }

    handleModalClose() {
        this.setState({ isVisible: false });
    }

    handleFormSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields(async (err, value) => {
            this.setState({ isSubmitting: true });
            if (!err) {
                const formData = {
                    ...value,
                    company_id: this.state.selectedCompanyId,
                };
                const request = await axios.post(
                    '/api/company_domain',
                    formData,
                    await checkTokenExpire(),
                );
                const { is_success, message, company_domain } = request.data;
                if (is_success) {
                    this.props.form.resetFields();
                    this.props.addDomain({ ...formData, id: company_domain.id });
                    notification.success({ message: 'Domain has been added' });
                } else {
                    notification.error({
                        message: 'Domain could not be added',
                        description: message,
                    });
                }
            }
            this.setState({ isSubmitting: false });
        });
    }

    async handleModalOk() {
        this.setState({ isSubmitting: true });
        const request = await axios.delete('/api/company_domain', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: this.state.id },
        });
        const { is_success } = request.data;
        if (is_success) {
            this.props.deleteDomain(this.state.id);
            notification.success({
                message: 'Selected domain has been successfully deleted',
            });
        } else {
            notification.error({
                message: 'Domain delete error',
                description: 'There was an error while trying to delete the selected domain',
            });
        }
        this.handleModalClose();
        this.setState({ id: null, isSubmitting: false, domain: null });
    }

    renderDomainList(data) {
        return data.map(({ id, domain }) => (
            <div className={styles.DomainListItem} key={id}>
                <Text strong>{domain}</Text>
                <Button
                    ghost
                    disabled={
                        this.props.buttons.find(({ feature_id }) => feature_id === 6213)
                            ? false
                            : true
                    }
                    icon="close"
                    shape="circle"
                    size="small"
                    type="danger"
                    onClick={() => {
                        this.setState({ id, domain });
                        this.handleModalOpen();
                    }}
                />
            </div>
        ));
    }

    render() {
        return (
            <div className={styles.Container}>
                <React.Fragment>
                    {this.props.current_user.data.is_system_admin && (
                        <CompanyFilterDropdown onChange={this.handleSelect} />
                    )}
                    <Form.Item label="Domain">
                        {this.props.form.getFieldDecorator('domain', {
                            rules: [{ required: true, message: 'Domain is required' }],
                        })(
                            <Input
                                autoComplete="off"
                                className={styles.Input}
                                onPressEnter={this.handleFormSubmit}
                            />,
                        )}
                        <Button
                            className={styles.AddDomainBtn}
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 6212)
                                    ? false
                                    : true
                            }
                            icon="plus"
                            loading={this.state.isSubmitting}
                            shape="circle"
                            size="small"
                            type="primary"
                            onClick={this.handleFormSubmit}
                        />
                    </Form.Item>
                    {this.renderDomainList(this.props.data)}
                    <Modal
                        title="Delete Domain"
                        okText="Yes"
                        onCancel={this.handleModalClose}
                        onOk={this.handleModalOk}
                        okButtonProps={{
                            ghost: true,
                            icon: 'check',
                            loading: this.state.isSubmitting,
                            type: 'danger',
                        }}
                        cancelText="No"
                        cancelButtonProps={cancelButtonProps}
                        visible={this.state.isVisible}
                    >
                        <Text>
                            <Icon theme="twoTone" twoToneColor="red" type="warning" /> Are you sure
                            you want to delete the following domain?{' '}
                        </Text>
                        <Text strong>{this.state.domain}</Text>
                    </Modal>
                </React.Fragment>
            </div>
        );
    }
}

function mapStateToProps({ companies, company_domains, current_user }) {
    return {
        companies,
        current_user,
        buttons: current_user.data.menu.buttons,
        data: company_domains.data,
    };
}

export default connect(mapStateToProps, {
    addDomain,
    deleteDomain,
    fetchCompanyDomains,
    resetDomainList,
})(Form.create({ name: 'add-domain' })(CompanyDomain));
