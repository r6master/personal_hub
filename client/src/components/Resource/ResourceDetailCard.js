import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Form, Input, Select, Typography, notification } from 'antd';
import AssignGroupModal from '../Modals/AssignGroupModal';
import DeleteContentModal from '../Modals/DeleteContentModal';
import Loader from '../Loader';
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
import styles from './Style/Resource.module.css';
import '../../index.css';
import 'antd/dist/antd.css';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from '../Modals/AttachModal';
import { IconButton, Stack } from '@mui/material';
import { InputDisplayNone, StackImage, DeleteButton } from './Style/ResourceStyle';
import { Delete as DeleteIcon, PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';
import { Document, Page, pdfjs } from 'react-pdf';
// import ContentAccess from '../Common/ContentAccess/ContentAccess';
import ResourceAccess from './ResourceAccess';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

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
            thumbnail_url: null,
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
                thumbnail_url:
                    this.props.resource.data.type === 'image'
                        ? `${this.props.resource.data.url}`
                        : this.props.resource.data.thumbnail_url
                        ? `${this.props.resource.data.thumbnail_url}`
                        : '/icon/image.png',
            });
            if (this.props.resource.data.privacy_level === this.props.privacy_level.group) {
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

    handleChangeThumbnail = prop => async event => {
        this.setState({
            [prop]: URL.createObjectURL(event.target.files[0]),
            thumbnail: await getBase64Async(event.target.files[0]),
            isResourceGroupChanged: true,
        });
    };

    handleThumbnailDelete = prop => event => {
        this.setState({
            [prop]: null,
            thumbnail: null,
            isResourceGroupChanged: true,
        });
    };

    onFormSubmit(e) {
        e.preventDefault();
        this.setState({ isSubmitting: true });
        this.props.form.validateFields(async (err, value) => {
            const { id, thumbnail_url, type, privacy_level } = this.props.resource.data;
            const formData = {
                ...value,
                id,
                type,
                privacy_level,
                thumbnail_url,
                thumbnail: this.state.thumbnail,
                time_updated: new Date().toUTCString(),
            };

            if (!err) {
                if (value.privacy_level === this.props.privacy_level.group) {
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
                    this.props.fetchResourceData(id, privacy_level);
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
        if (value === this.props.privacy_level.group) this.handleModalView();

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
                                if (line !== '')
                                    return (
                                        <span key={line}>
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

        // const uploadButton = (
        //     <div>
        //         <Icon type="plus" />
        //         <div className="ant-upload-text">Upload</div>
        //     </div>
        // );

        return (
            <div>
                {data.type === 'pdf' && (
                    <div className={styles.UploadBox}>
                        <div className={styles.pdfPrviewFrame}>
                            <Document file={`${data.url}`} width={200} height={300}>
                                <Page key={`page_1`} pageNumber={1} width={200} height={300} />
                            </Document>
                        </div>
                    </div>
                )}

                {data.type === 'model' && (
                    <div className={styles.UploadBox}>
                        {this.state.isModifying ? (
                            <Stack style={StackImage}>
                                <img
                                    alt="resource-thumbnail"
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
                        ) : (
                            <img
                                alt="attachment"
                                className={styles.ThumbnailImage}
                                src={
                                    this.state.thumbnail_url === null
                                        ? '/icon/image.png'
                                        : this.state.thumbnail_url
                                }
                            />
                        )}
                    </div>
                )}
                {data.type !== 'model' && (
                    <div className={data.type === 'image' ? styles.PreviewContainer : ''}>
                        {data.type !== 'pdf' && (
                            <img
                                alt="attachment"
                                className={styles.ThumbnailImage}
                                src={
                                    this.state.thumbnail_url === null
                                        ? '/icon/image.png'
                                        : this.state.thumbnail_url
                                }
                            />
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
                                    <Option key="PUBLIC" value={this.props.privacy_level.public}>
                                        PUBLIC
                                    </Option>
                                    <Option
                                        key="COMPANY"
                                        value={this.props.privacy_level.company}
                                        disabled={
                                            this.props.current_user.data.company_id ? false : true
                                        }
                                    >
                                        COMPANY
                                    </Option>
                                    <Option
                                        key="GROUP"
                                        value={this.props.privacy_level.group}
                                        disabled={
                                            this.props.current_user.data.company_id ? false : true
                                        }
                                    >
                                        GROUP
                                    </Option>
                                    <Option key="PRIVATE" value={this.props.privacy_level.private}>
                                        PRIVATE
                                    </Option>
                                </Select>,
                            )}
                            {this.state.selectedPrivacyLevel === this.props.privacy_level.group && (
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
                {/* <ContentAccess isModifying={this.state.isModifying} /> */}
                {/* <ResourceAccess isModifying={this.state.isModifying} /> */}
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

function mapStateToProps({ current_user, resource, resource_group, privacy_level }) {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
        resource,
        resource_group,
        privacy_level,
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
