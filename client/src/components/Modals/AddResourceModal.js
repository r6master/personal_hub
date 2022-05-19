import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input, Upload, Modal, Select, InputNumber, Typography } from 'antd';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from './AttachModal';
import { resetResourceGroup, fetchResourceGroup, changeResourceGroup } from '../../actions';
import AssignGroupModal from '../Modals/AssignGroupModal';
import styles from './Modals.module.css';
import { IconButton, Stack } from '@mui/material';
import { InputDisplayNone, DeleteButton } from './ModalStyle';
import { Delete as DeleteIcon, PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';

const { TextArea } = Input;
const { Option } = Select;
const { Text } = Typography;

class AddResourceModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isFileSelected: false,
            isResourceGroupModalVisible: false,
            previewModalVisible: false,
            previewType: null,
            previewUrl: null,
            selectedFileName: '',
            selectedPrivacyLevel: null,
            thumbnail: null,
        };
        this.handlePreviewModalCancel = this.handlePreviewModalCancel.bind(this);
        this.handleResourceGroupModalCancel = this.handleResourceGroupModalCancel.bind(this);
        this.handleFilePreview = this.handleFilePreview.bind(this);
        this.handlePreviewClick = this.handlePreviewClick.bind(this);
        this.handleUploadChange = this.handleUploadChange.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
    }
    componentDidMount() {
        this.props.resetResourceGroup();
    }

    componentWillUnmount() {
        this.props.onAttachReset();
        this.props.onThumbnailReset();
        this.props.resetResourceGroup();
        this.setState({ previewFile: null, previewType: null });
    }

    async handleFilePreview(file) {
        const preview = await getBase64Async(file);
        file.thumbUrl = preview;
        if (file.type.includes('video')) return '/icon/video.png';
        if (file.type.includes('pdf')) return '/icon/pdf.png';
        return preview;
    }

    handlePreviewModalCancel() {
        this.setState({ previewModalVisible: false });
    }

    handleResourceGroupModalCancel() {
        this.setState({ isResourceGroupModalVisible: false });
    }

    handlePreviewClick({ originFileObj, type }) {
        this.setState({
            previewModalVisible: true,
            previewType: type,
            previewUrl: originFileObj.thumbUrl,
        });
    }

    handleUploadChange({ fileList }) {
        if (fileList.length) {
            const attach = fileList.slice(-1);
            const { name } = attach[0];
            this.setState({ isFileSelected: true, selectedFileName: name });
            this.props.onAttachChange(attach);
        } else {
            this.setState({ isFileSelected: false, selectedFileName: '' });
            this.props.onAttachReset();
        }
    }

    getAcceptedFileTypes() {
        switch (this.props.resourceType) {
            case 'model':
                return '.zip';
            case 'video':
                return '.avi, .mp4, .mov';
            case 'audio':
                return '.wav, .mp3';
            case 'image':
                return '.png, .jpg';
            case 'pdf':
                return '.pdf';
            default:
                return '.zip';
        }
    }

    handleChangeThumbnail = prop => async event => {
        this.setState({
            [prop]: URL.createObjectURL(event.target.files[0]),
            thumbnail: await getBase64Async(event.target.files[0]),
        });
    };

    handleThumbnailDelete = prop => event => {
        this.setState({
            [prop]: null,
            thumbnail: null,
        });
    };

    handleFormSubmit() {
        this.props.onFormSubmit(this.state.thumbnail);
    }

    render() {
        const { getFieldDecorator, isFieldsTouched } = this.props.form;
        return (
            <Modal
                destroyOnClose
                closable={false}
                title="Add Resource"
                visible={this.props.isVisible}
                okButtonProps={{
                    icon: 'plus',
                    disabled: !isFieldsTouched() && !this.state.isFileSelected,
                    loading: this.props.isSubmitting,
                }}
                okText="Add"
                cancelButtonProps={{ icon: 'close' }}
                onOk={this.handleFormSubmit}
                onCancel={this.props.onResourceModalClose}
            >
                <Form.Item>
                    <Upload
                        accept={this.getAcceptedFileTypes()}
                        action="/api/file"
                        beforeUpload={() => false}
                        listType="picture"
                        onChange={this.handleUploadChange}
                        onPreview={this.handlePreviewClick}
                        previewFile={this.handleFilePreview}
                    >
                        <Button icon="upload">Select a file</Button>
                        <Text className={styles.AllowedFileTypes} type="secondary">
                            ({this.getAcceptedFileTypes()})
                        </Text>
                    </Upload>
                </Form.Item>
                <Form>
                    <Form.Item label="Title">
                        {getFieldDecorator('title', {
                            initialValue: this.state.selectedFileName,
                            rules: [{ required: true, message: 'Title is required' }],
                        })(<Input autoComplete="off" className={styles.AddCompanyInput} />)}
                    </Form.Item>
                    <Form.Item label="Description">
                        {getFieldDecorator('description')(
                            <TextArea className={styles.AddCompanyInput} />,
                        )}
                    </Form.Item>
                    <Form.Item label="Privacy Level">
                        {getFieldDecorator('privacy_level', {
                            initialValue: this.props.current_user.data.company_id
                                ? this.props.privacy_level.company
                                : this.props.privacy_level.public,
                        })(
                            <Select
                                className={styles.AddCompanyInput}
                                onChange={value =>
                                    this.setState({
                                        selectedPrivacyLevel: value,
                                        isResourceGroupModalVisible:
                                            value === this.props.privacy_level.group ? true : false,
                                    })
                                }
                            >
                                <Option value={this.props.privacy_level.public}>PUBLIC</Option>
                                <Option
                                    disabled={
                                        this.props.current_user.data.company_id ? false : true
                                    }
                                    value={this.props.privacy_level.company}
                                >
                                    COMPANY
                                </Option>
                                <Option
                                    disabled={
                                        this.props.current_user.data.company_id ? false : true
                                    }
                                    value={this.props.privacy_level.group}
                                >
                                    GROUP
                                </Option>
                                <Option value={this.props.privacy_level.private}>PRIVATE</Option>
                            </Select>,
                        )}
                        {this.state.selectedPrivacyLevel === this.props.privacy_level.group && (
                            <Button
                                className={styles.GroupBtn}
                                icon="more"
                                shape="circle"
                                size="small"
                                onClick={() => this.setState({ isResourceGroupModalVisible: true })}
                            />
                        )}
                    </Form.Item>
                    <Form.Item label="Version">
                        {getFieldDecorator('version')(
                            <InputNumber className={styles.AddCompanyInput} step={0.1} />,
                        )}
                    </Form.Item>
                    {this.props.resourceType === 'model' && (
                        <Stack>
                            <img
                                alt="thumbnail"
                                src={this.state.thumbnail_url}
                                className={styles.ThumbnailImage}
                            />
                            <span>
                                <label htmlFor="icon-button-file">
                                    <Input
                                        accept="image/*"
                                        id="icon-button-file"
                                        type="file"
                                        onChange={this.handleChangeThumbnail('thumbnail_url')}
                                        style={InputDisplayNone}
                                    />
                                    <IconButton
                                        color="primary"
                                        aria-label="upload picture"
                                        component="span"
                                    >
                                        <PhotoCameraIcon />
                                    </IconButton>
                                </label>
                                <IconButton
                                    style={DeleteButton}
                                    onClick={this.handleThumbnailDelete('thumbnail_url')}
                                    component="span"
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </span>
                        </Stack>
                    )}
                </Form>
                <AttachModal
                    handleOnCancel={this.handlePreviewModalCancel}
                    isVisible={this.state.previewModalVisible}
                    type={this.state.previewType}
                    url={this.state.previewUrl}
                />
                <AssignGroupModal
                    visible={this.state.isResourceGroupModalVisible}
                    onCancel={this.handleResourceGroupModalCancel}
                    onGroupChange={null}
                    handleGroupPath={null}
                    item={this.props.resource_group.data}
                    onFetchGroup={this.props.fetchResourceGroup}
                    onResetGroup={this.props.resetResourceGroup}
                    onChangeGroup={this.props.changeResourceGroup}
                    modalType="asset"
                />
            </Modal>
        );
    }
}

function mapStateToProps({ current_user, resource_group, privacy_level }) {
    return {
        current_user,
        resource_group,
        privacy_level,
    };
}

export default connect(mapStateToProps, {
    resetResourceGroup,
    fetchResourceGroup,
    changeResourceGroup,
})(Form.create({ name: 'add-resource' })(AddResourceModal));
