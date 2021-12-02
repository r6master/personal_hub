import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Form, Input, Select, Typography, notification, Upload, Icon } from 'antd';
import AssignGroupModal from '../Modals/AssignGroupModal';
import DeleteContentModal from '../Modals/DeleteContentModal';
import Loader from '../Loader';
import Preview from '../Preview';
import { authorizeRequest, fetchToken } from '../../utils/token';
import { getLocalTime } from '../../utils/getLocalTime';
import {
    fetchResourceGroup,
    resetResourceData,
    resetResourceGroup,
    resetUpdateResource,
    updateResource,
    changeResourceGroup,
    fetchResourceData,
} from '../../actions';
import styles from './ResourceDetailCard.module.css';
import '../../index.css';
import 'antd/dist/antd.css';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from '../Modals/AttachModal';

const { TextArea } = Input;
const { Option } = Select;
const { Text } = Typography;

const style = {
    height: '90%',
    overflowY: 'scroll',
    overflowWrap: 'break-word',
};

class ResourceDetailCard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            deleteContentModalVisible: false,
            isResourceGroupChanged: false,
            isModifying: false,
            isResourceGroupModalVisible: false,
            selectedPrivacyLevel: null,
            groupPath: '',
            isGroupPath: false,
            previewModalVisible: false,
            previewType: null,
            previewUrl: null,
            thumbnail: null,
        };
        this.onFormSubmit = this.onFormSubmit.bind(this);
        this.handleOnOk = this.handleOnOk.bind(this);
        this.handleOnCancel = this.handleOnCancel.bind(this);
        this.onResourceGroupModalCancel = this.onResourceGroupModalCancel.bind(this);
        this.onResourceGroupChange = this.onResourceGroupChange.bind(this);
        this.handleSelectChange = this.handleSelectChange.bind(this);
        this.handleModalView = this.handleModalView.bind(this);
        this.handleGroupPath = this.handleGroupPath.bind(this);
        this.handleMouseEnter = this.handleMouseEnter.bind(this);
        this.handleMouseLeave = this.handleMouseLeave.bind(this);
        this.handleThumbnailPreview = this.handleThumbnailPreview.bind(this);
        this.handleThumbnailPreviewClick = this.handleThumbnailPreviewClick.bind(this);
        this.handlePreviewModalCancel = this.handlePreviewModalCancel.bind(this);
        this.handlePreviewClick = this.handlePreviewClick.bind(this);
        this.handleThumbnailChange = this.handleThumbnailChange.bind(this);
    }

    componentDidUpdate(prevProps) {
        // 다른 리소스를 선택시 리소스 그룹 재요청
        if (prevProps.resource.data.id !== this.props.resource.data.id) {
            this.props.resetResourceGroup();
            this.props.resource.data.id &&
                this.props.fetchResourceGroup(this.props.resource.data.id);
            this.setState({
                isModifying: false,
                selectedPrivacyLevel: this.props.resource.data.privacy_level,
                groupPath: '',
                previewUrl:
                    this.props.resource.data.type === 'image'
                        ? `${this.props.resource.data.url}`
                        : (this.props.resource.data.thumbnail_url ? `${this.props.resource.data.thumbnail_url}` : '/icon/image.png'),
            });
            if (
                this.props.resource.data.privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_GROUP
            ) {
                this.setState({ isGroupPath: true });
            }
        }
    }

    componentWillUnmount() {
        this.props.resetResourceGroup();
        this.props.resetResourceData();
    }

    handleMouseEnter() {
        this.setState({ isHovering: true });
    }

    handleMouseLeave() {
        this.setState({ isHovering: false });
    }

    handleThumbnailChange = info => {
        this.setState({ isResourceGroupChanged: true });
        if (info.fileList.length === 0) {
            this.setState({ previewUrl: null });
            return;
        }
    };

    async handleThumbnailPreview(file) {
        const preview = await getBase64Async(file);
        file.thumbUrl = preview;
        this.setState({ previewUrl: preview });
        return preview;
    }

    handleThumbnailPreviewClick({ originFileObj, type }) {
        this.setState({
            previewModalVisible: true,
            previewType: type,
            previewUrl: originFileObj.thumbUrl,
        });
    }

    handlePreviewModalCancel() {
        this.setState({ previewModalVisible: false });
    }

    handlePreviewClick({ originFileObj, type }) {
        this.setState({
            previewModalVisible: true,
            previewType: type,
            previewUrl: originFileObj.thumbUrl,
        });
    }

    onFormSubmit(e) {
        e.preventDefault();
        this.setState({ isSubmitting: true });
        this.props.form.validateFields(async (err, value) => {
            const { id, thumbnail_url, type } = this.props.resource.data;
            const formData = {
                ...value,
                id,
                type,
                thumbnail_url,
                thumbnail: this.state.previewUrl,
                time_updated: new Date().toUTCString(),
            };

            if (!err) {
                if (value.privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_GROUP) {
                    if (this.props.resource_group.data.length > 0) {
                        await axios.post(
                            '/api/resource_group_info',
                            { resource_id: id, groups: this.props.resource_group.data },
                            authorizeRequest(),
                        );
                    } else {
                        this.setState({ isSubmitting: false });
                        return notification.warning({
                            message: 'You must select at least one group for this resource',
                        });
                    }
                } else {
                    const request = await axios.delete('/api/resource_group_info', {
                        headers: { Authorization: `Bearer ${fetchToken()}` },
                        data: { id },
                    });
                    const { is_success } = request.data;
                    if (is_success) {
                        this.setState({ groupPath: '' });
                        this.props.resetResourceGroup();
                    }
                }
                const request = await axios.put('/api/resource', formData, authorizeRequest());
                const { is_success } = request.data;
                if (is_success) {
                    this.props.updateResource();
                    notification.success({ message: 'Resource successfully updated' });
                    this.props.resetUpdateResource();
                    this.props.fetchResourceData(id);
                } else {
                    notification.error({ message: 'Resource could not be modified' });
                }
                this.setState({ isModifying: false, isSubmitting: false });
            }
        });
    }

    handleOnOk() {
        this.setState({ deleteContentModalVisible: false });
        this.props.resetResourceData();
    }

    handleOnCancel() {
        this.setState({ deleteContentModalVisible: false });
    }

    handleSelectChange(value) {
        this.handleModalView();
        this.setState({ selectedPrivacyLevel: value });
    }

    handleModalView() {
        this.setState({ isResourceGroupModalVisible: true, isGroupPath: false });
    }

    onResourceGroupModalCancel() {
        this.setState({ isResourceGroupModalVisible: false, isGroupPath: true });
    }

    onResourceGroupChange() {
        this.setState({ isResourceGroupChanged: true });
    }

    renderLoading() {
        return <Loader delay={1000} height="100%" tip="" />;
    }

    renderDefaultMessage() {
        return <Typography>Select a row for detail</Typography>;
    }

    async handleGroupPath() {
        let path = '';
        for (let i = 0; i < this.props.resource_group.data.length; i++) {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${this.props.resource_group.data[i]}`,
                authorizeRequest(),
            );
            path = request.data.path + '\n' + path;
            this.setState({ groupPath: path });
        }
    }

    renderResourceGroupList() {
        if (this.state.groupPath === '') this.handleGroupPath();
        return (
            this.state.isGroupPath &&
            this.state.groupPath !== '' && (
                <Form.Item label="Assigned Group">
                    <Typography>
                        {this.state.groupPath
                            .split('\n')
                            .sort()
                            .map(line => {
                                return (
                                    <span>
                                        {line}
                                        <br />
                                    </span>
                                );
                            })}
                    </Typography>
                </Form.Item>
            )
        );
    }

    renderResourceDetail(data) {
        const { getFieldDecorator } = this.props.form;

        const renderTimeUpdated = () => {
            const { fullDate } = getLocalTime(data.time_updated);
            return (
                <Typography>
                    <Text strong>Time Updated: </Text> {fullDate}
                </Typography>
            );
        };
        const renderFileSize = () => {
            const { size } = data;
            const sizeInMb = (parseInt(size) / (1024 * 1024)).toFixed(2);
            const sizeInKb = (parseInt(size) / 1024).toFixed(2);
            if (size) {
                return (
                    <Typography>
                        <Text strong>Size: </Text>
                        <span>{sizeInKb > 1024 ? `${sizeInMb} MB` : `${sizeInKb} KB`}</span>
                    </Typography>
                );
            } else {
                return (
                    <Typography>
                        <Text strong>Size: </Text> N/A
                    </Typography>
                );
            }
        };

        const uploadButton = (
            <div>
                <Icon type="plus" />
                <div className="ant-upload-text">Upload</div>
            </div>
        );

        return (
            <div>
                {data.type === 'model' && (
                    <div className={styles.UploadBox}>
                        <Upload
                            name="avatar"
                            accept=".jpg, .png, .jpeg"
                            showUploadList={true}
                            listType="picture-card"
                            disabled={!this.state.isModifying}
                            className="avatar-uploader"
                            accept=".jpg, .png, .jpeg"
                            action="/api/file"
                            beforeUpload={() => false}
                            onChange={this.handleThumbnailChange}
                            onPreview={this.handleThumbnailPreviewClick}
                            previewFile={this.handleThumbnailPreview}
                        >
                            {this.state.previewUrl !== null ? (
                                <img
                                    src={this.state.previewUrl}
                                    alt="avatar"
                                    style={{ width: '100%' }}
                                />
                            ) : (
                                uploadButton
                            )}
                        </Upload>
                    </div>
                )}
                {data.type !== 'model' && (
                    <div className={data.type === 'image' ? styles.PreviewContainer : ''}>
                        {data.type !== 'pdf' && (
                            <Preview type={data.type} url={data.url} width="100%" />
                        )}
                    </div>
                )}

                <Form onSubmit={this.onFormSubmit}>
                    <Form.Item label="Title">
                        {getFieldDecorator('title', {
                            initialValue: data.title,
                            rules: this.state.isModifying
                                ? [{ required: true, message: 'Resource title is required' }]
                                : [],
                        })(
                            <Input
                                autoComplete="off"
                                disabled={!this.state.isModifying}
                                type="text"
                            />,
                        )}
                    </Form.Item>
                    <Form.Item label="Description">
                        {getFieldDecorator('description', {
                            initialValue: data.description,
                        })(
                            <TextArea
                                autoSize
                                autoComplete="off"
                                disabled={!this.state.isModifying}
                                type="text"
                            />,
                        )}
                    </Form.Item>
                    <Form.Item label="Privacy Level">
                        <div className={styles.PrivacyLevelInput}>
                            {getFieldDecorator('privacy_level', {
                                initialValue: data.privacy_level,
                            })(
                                <Select
                                    disabled={!this.state.isModifying}
                                    onChange={this.handleSelectChange}
                                >
                                    <Option
                                        key="PUBLIC"
                                        value={process.env.REACT_APP_PRIVACY_LEVEL_PUBLIC}
                                    >
                                        PUBLIC
                                    </Option>
                                    <Option
                                        key="COMPANY"
                                        value={process.env.REACT_APP_PRIVACY_LEVEL_COMPANY}
                                        disabled={
                                            this.props.current_user.data.company_id ? false : true
                                        }
                                    >
                                        COMPANY
                                    </Option>
                                    <Option
                                        key="GROUP"
                                        value={process.env.REACT_APP_PRIVACY_LEVEL_GROUP}
                                        disabled={
                                            this.props.current_user.data.company_id ? false : true
                                        }
                                    >
                                        GROUP
                                    </Option>
                                    <Option
                                        key="PRIVATE"
                                        value={process.env.REACT_APP_PRIVACY_LEVEL_PRIVATE}
                                    >
                                        PRIVATE
                                    </Option>
                                </Select>,
                            )}
                            {this.state.selectedPrivacyLevel ===
                                process.env.REACT_APP_PRIVACY_LEVEL_GROUP && (
                                <Button
                                    className={styles.GroupBtn}
                                    disabled={!this.state.isModifying}
                                    icon="more"
                                    shape="circle"
                                    size="small"
                                    onClick={this.handleModalView}
                                />
                            )}
                        </div>
                    </Form.Item>
                    {this.renderResourceGroupList()}
                    <Typography>
                        <Text strong>Type: </Text>
                        {data.type}
                    </Typography>
                    {renderFileSize()}
                    <Typography>
                        <Text strong>Creator: </Text>
                        {data.first_name} {data.last_name}
                    </Typography>
                    {renderTimeUpdated()}
                    <Typography>
                        <Text strong>Downloads: </Text>
                        {data.download_count}
                    </Typography>
                    <Typography>
                        <Text strong>Likes: </Text>
                        {data.like_count}
                    </Typography>
                    <Typography>
                        <Text strong>Comments: </Text>
                        {data.comment_count}
                    </Typography>
                </Form>
            </div>
        );
    }

    renderBtns() {
        const { id } = this.props.current_user.data;
        const { creator_id } = this.props.resource.data;
        return (
            <div>
                <React.Fragment>
                    {this.state.isModifying ? (
                        <Button
                            block
                            size="large"
                            className={styles.Button}
                            disabled={
                                (this.props.buttons.find(({ feature_id }) => feature_id === 2002) ||
                                    id === creator_id) &&
                                (this.props.form.isFieldsTouched() ||
                                    this.state.isResourceGroupChanged)
                                    ? false
                                    : true
                            }
                            htmlType="submit"
                            icon="save"
                            loading={this.state.isSubmitting}
                            type="primary"
                            onClick={e => this.onFormSubmit(e)}
                        >
                            Save
                        </Button>
                    ) : (
                        <Button
                            block
                            size="large"
                            className={styles.Button}
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 2002) ||
                                id === creator_id
                                    ? false
                                    : true
                            }
                            icon="edit"
                            type="primary"
                            onClick={() => this.setState({ isModifying: true })}
                        >
                            Edit
                        </Button>
                    )}
                </React.Fragment>
                <React.Fragment>
                    {this.state.isModifying ? (
                        <Button
                            block
                            size="large"
                            className={styles.Button}
                            icon="close"
                            onClick={() => {
                                this.setState({
                                    isModifying: false,
                                    selectedPrivacyLevel: this.props.resource.data.privacy_level,
                                });
                                this.props.form.resetFields();
                            }}
                        >
                            Cancel
                        </Button>
                    ) : (
                        <Button
                            block
                            size="large"
                            className={styles.Button}
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 2003) ||
                                id === creator_id
                                    ? false
                                    : true
                            }
                            icon="delete"
                            type="danger"
                            onClick={() => this.setState({ deleteContentModalVisible: true })}
                        >
                            Delete
                        </Button>
                    )}
                </React.Fragment>
            </div>
        );
    }

    render() {
        const { data, is_fetching } = this.props.resource;

        return (
            <React.Fragment>
                <Card bodyStyle={style} className={styles.DetailCard} title="Detail">
                    {is_fetching && this.renderLoading()}
                    {!is_fetching &&
                        Object.entries(data).length === 0 &&
                        this.renderDefaultMessage()}
                    <div className={styles.DetailContainer}>
                        {!is_fetching &&
                            Object.entries(data).length > 0 &&
                            this.renderResourceDetail(data)}
                        {!is_fetching && data.id && this.renderBtns()}
                    </div>
                </Card>
                <DeleteContentModal
                    visible={this.state.deleteContentModalVisible}
                    onOk={this.handleOnOk}
                    onCancel={this.handleOnCancel}
                />
                <AssignGroupModal
                    visible={this.state.isResourceGroupModalVisible}
                    onCancel={this.onResourceGroupModalCancel}
                    onGroupChange={this.onResourceGroupChange}
                    handleGroupPath={this.handleGroupPath}
                    item={this.props.resource_group.data}
                    onFetchGroup={this.props.fetchResourceGroup}
                    onResetGroup={this.props.resetResourceGroup}
                    onChangeGroup={this.props.changeResourceGroup}
                    modalType="asset"
                />
                <AttachModal
                    handleOnCancel={this.handlePreviewModalCancel}
                    isVisible={this.state.previewModalVisible}
                    type={this.state.previewType}
                    url={this.state.previewUrl}
                />
            </React.Fragment>
        );
    }
}

function mapStateToProps({ current_user, resource, resource_group }) {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
        resource,
        resource_group,
    };
}

export default withRouter(
    connect(mapStateToProps, {
        fetchResourceGroup,
        resetResourceData,
        resetResourceGroup,
        resetUpdateResource,
        updateResource,
        changeResourceGroup,
        fetchResourceData,
    })(Form.create({ name: 'modify-resource' })(ResourceDetailCard)),
);
