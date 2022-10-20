import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Avatar, Button, Card, Form, Input, Popconfirm, Typography, notification } from 'antd';
import Loader from '../../Loader';
import AvatarEditorModal from '../../Modals/AvatarEditorModal';
import DeleteCompanyModal from '../../Modals/DeleteCompanyModal';
import { checkTokenExpire } from '../../../utils/auth';
import { fetchCompanyData, fetchCompanyList, resetCompanyData } from '../../../actions';
import styles from '../Style/Company.module.css';

const { TextArea } = Input;

const style = {
    height: '90%',
    overflowY: 'scroll',
    overflowWrap: 'break-word',
};

class CompanyDetailCard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            blob: null,
            isLogoEditorModalOpen: false,
            isDeleteModalVisible: false,
            isHovering: false,
            isLogoChanged: false,
            isModifying: false,
            isSubmitting: false,
            logoUrl: null,
        };
        this.handleSubmit = this.handleSubmit.bind(this);
        this.handleDeleteModalOk = this.handleDeleteModalOk.bind(this);
        this.handleDeleteModalCancel = this.handleDeleteModalCancel.bind(this);
        this.handleDeleteModalOpen = this.handleDeleteModalOpen.bind(this);
        this.handleEdit = this.handleEdit.bind(this);
        this.handleEditCancel = this.handleEditCancel.bind(this);
        this.handleMouseEnter = this.handleMouseEnter.bind(this);
        this.handleMouseLeave = this.handleMouseLeave.bind(this);
        this.handleRemoveLogoConfirm = this.handleRemoveLogoConfirm.bind(this);
        this.handleLogoModalOpen = this.handleLogoModalOpen.bind(this);
        this.handleLogoModalClose = this.handleLogoModalClose.bind(this);
        this.handleLogoModalOk = this.handleLogoModalOk.bind(this);
    }

    componentDidUpdate(prevProps) {
        if (prevProps.company.data.id !== this.props.company.data.id) {
            this.setState({
                blob: null,
                isLogoChanged: false,
                isModifying: false,
                logoUrl: null,
            });
        }
        if (prevProps.company.data.logo_url !== this.props.company.data.logo_url) {
            if (this.props.company.data.logo_url) {
                this.setState({ logoUrl: `${this.props.company.data.logo_url}` });
            } else {
                this.setState({ logoUrl: null });
            }
        }
    }

    componentWillUnmount() {
        this.props.resetCompanyData();
    }

    handleSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields(async (err, value) => {
            if (!err) {
                this.setState({ isSubmitting: true });
                const { id, logo_url, name } = this.props.company.data;
                const formData = {
                    logo_url,
                    name,
                    blob: this.state.blob,
                    company_id: id,
                    description: value.description,
                    is_logo_changed: this.state.isLogoChanged,
                };

                const request = await axios.put('/api/company', formData, await checkTokenExpire());
                const { is_success, company_id } = request.data;
                if (is_success) {
                    await this.props.fetchCompanyList();
                    await this.props.fetchCompanyData(company_id);
                    notification.success({ message: 'Company info has been modified' });
                } else {
                    notification.error({ message: 'Company info could not be modified' });
                }

                this.setState({
                    blob: null,
                    isLogoChanged: false,
                    isModifying: false,
                    isSubmitting: false,
                });
            }
        });
    }

    handleDeleteModalOk() {
        this.setState({ isDeleteModalVisible: false });
    }

    handleDeleteModalCancel() {
        this.setState({ isDeleteModalVisible: false });
    }

    handleEdit() {
        this.setState({ isModifying: true });
    }

    handleEditCancel() {
        const { logo_url } = this.props.company.data;
        if (logo_url) {
            this.setState({ logoUrl: `/${logo_url}` });
        } else {
            this.setState({ logoUrl: null });
        }
        this.setState({ blob: null, isModifying: false });
        this.props.form.resetFields();
    }

    handleDeleteModalOpen() {
        this.setState({ isDeleteModalVisible: true });
    }

    handleMouseEnter() {
        this.setState({ isHovering: true });
    }

    handleMouseLeave() {
        this.setState({ isHovering: false });
    }

    handleRemoveLogoConfirm() {
        this.setState({ blob: null, isLogoChanged: true, logoUrl: null });
    }

    handleLogoModalOpen() {
        this.setState({ isLogoEditorModalOpen: true });
    }

    handleLogoModalClose() {
        this.setState({ isLogoEditorModalOpen: false });
    }

    handleLogoModalOk(blob) {
        this.setState({ blob, isLogoChanged: true, logoUrl: blob });
        this.handleLogoModalClose();
    }

    renderLoading() {
        return <Loader delay={1000} height="100%" tip="" />;
    }

    renderDefaultMessage() {
        return <Typography>Select a row for detail</Typography>;
    }

    renderCompanyDetail() {
        const { data } = this.props.company;
        const { getFieldDecorator } = this.props.form;
        return (
            <Form onSubmit={this.handleSubmit}>
                <div className={styles.LogoContainer}>
                    <Avatar
                        className={styles.CompanyLogo}
                        icon="picture"
                        onMouseEnter={this.handleMouseEnter}
                        onMouseLeave={this.handleMouseLeave}
                        size={180}
                        src={this.state.logoUrl}
                    />
                    {this.state.isModifying && (
                        <div
                            className={`${this.state.isHovering ? styles.Dimmer : styles.Hidden}`}
                            onMouseEnter={this.handleMouseEnter}
                            onMouseLeave={this.handleMouseLeave}
                        >
                            <div className={styles.UploadBtnContainer}>
                                <Button
                                    disabled={!this.state.isModifying}
                                    icon="camera"
                                    shape="circle"
                                    type="primary"
                                    onClick={this.handleLogoModalOpen}
                                />
                                {this.state.logoUrl && this.state.isHovering && (
                                    <Popconfirm
                                        placement="top"
                                        title="Are you sure you want to remove this logo?"
                                        onConfirm={this.handleRemoveLogoConfirm}
                                        okText="Yes"
                                        cancelText="No"
                                    >
                                        <Button icon="delete" shape="circle" type="danger" />
                                    </Popconfirm>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                <Form.Item label="Name">
                    <Input
                        disabled
                        autoComplete="off"
                        className={styles.Input}
                        type="text"
                        value={data.name}
                    />
                </Form.Item>
                <Form.Item label="Description">
                    {getFieldDecorator('description', {
                        initialValue: data.description,
                    })(
                        <TextArea
                            autoSize
                            autoComplete="off"
                            className={styles.Input}
                            disabled={!this.state.isModifying}
                            type="text"
                        />,
                    )}
                </Form.Item>
                <Form.Item label="Domain">
                    {data.domain.length > 0 ? (
                        <ul>
                            {data.domain.map(({ name }, index) => (
                                <li key={index}>{name}</li>
                            ))}
                        </ul>
                    ) : (
                        'N/A'
                    )}
                </Form.Item>
            </Form>
        );
    }

    renderBtns() {
        return (
            <div>
                {this.state.isModifying ? (
                    <Button
                        block
                        className={styles.Button}
                        disabled={!this.props.form.isFieldsTouched() && !this.state.isLogoChanged}
                        htmlType="submit"
                        icon="save"
                        loading={this.state.isSubmitting}
                        size="large"
                        type="primary"
                        onClick={this.handleSubmit}
                    >
                        Save
                    </Button>
                ) : (
                    <Button
                        block
                        className={styles.Button}
                        icon="edit"
                        size="large"
                        type="primary"
                        onClick={this.handleEdit}
                    >
                        Edit
                    </Button>
                )}
                {this.state.isModifying ? (
                    <Button
                        block
                        className={styles.Button}
                        icon="close"
                        size="large"
                        onClick={this.handleEditCancel}
                    >
                        Cancel
                    </Button>
                ) : (
                    <Button
                        block
                        className={styles.Button}
                        icon="delete"
                        size="large"
                        type="danger"
                        onClick={this.handleDeleteModalOpen}
                    >
                        Delete
                    </Button>
                )}
            </div>
        );
    }

    render() {
        const { data, is_fetching } = this.props.company;
        return (
            <React.Fragment>
                <Card bodyStyle={style} className={styles.DetailCard} title="Detail">
                    <div className={styles.DetailContainer}>
                        {is_fetching && this.renderLoading()}
                        {!is_fetching && !data.id && this.renderDefaultMessage()}
                        {!is_fetching && data.id && this.renderCompanyDetail()}
                        {!is_fetching && data.id && this.renderBtns()}
                    </div>
                </Card>
                <AvatarEditorModal
                    onCancel={this.handleLogoModalClose}
                    onOk={this.handleLogoModalOk}
                    visible={this.state.isLogoEditorModalOpen}
                />
                <DeleteCompanyModal
                    onCancel={this.handleDeleteModalCancel}
                    onOk={this.handleDeleteModalOk}
                    visible={this.state.isDeleteModalVisible}
                />
            </React.Fragment>
        );
    }
}

function mapStateToProps({ company }) {
    return { company };
}

export default withRouter(
    connect(mapStateToProps, {
        fetchCompanyData,
        fetchCompanyList,
        resetCompanyData,
    })(Form.create({ name: 'modify-company' })(CompanyDetailCard)),
);
