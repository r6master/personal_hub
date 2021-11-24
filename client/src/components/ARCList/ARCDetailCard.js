import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Form, Typography, Select, Input, notification, Upload, Icon } from 'antd';
import Loader from '../Loader';
import { authorizeRequest, fetchToken } from '../../utils/token';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import {
    fetchGuideGroup,
    resetGuideGroup,
    resetGuideData,
    setDefaultGuidePrivacyLevel,
    changeGuideGroup,
    fetchGuideData,
} from '../../actions';
import styles from './ARCList.module.css';
import AssignGroupModal from '../Modals/AssignGroupModal';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from '../Modals/AttachModal';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const style = {
    height: '90%',
    overflowY: 'scroll',
    overflowWrap: 'break-word',
};

class ARCDetailCard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            deleteGuideModalVisible: false,
            isModifying: false,
            isSubmitting: false,
            isGuideGroupModalVisible: false,
            isGuideGroupChanged: false,
            selectedPrivacyLevel: null,
            isGroupPath: false,
            groupPath: '',
            previewModalVisible: false,
            previewType: null,
            previewUrl: null,
        };
        this.handleOnOk = this.handleOnOk.bind(this);
        this.handleOnCancel = this.handleOnCancel.bind(this);
        this.handleDeleteModalShow = this.handleDeleteModalShow.bind(this);
        this.handleViewClick = this.handleViewClick.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
        this.handleSelectChange = this.handleSelectChange.bind(this);
        this.handleGuideGroupModalOpen = this.handleGuideGroupModalOpen.bind(this);
        this.handleGuideGroupModalCancel = this.handleGuideGroupModalCancel.bind(this);
        this.handleGuideGroupChange = this.handleGuideGroupChange.bind(this);
        this.handleGroupPath = this.handleGroupPath.bind(this);
        this.handleThumbnailPreview = this.handleThumbnailPreview.bind(this);
        this.handleThumbnailPreviewClick = this.handleThumbnailPreviewClick.bind(this);
        this.handlePreviewModalCancel = this.handlePreviewModalCancel.bind(this);
        this.handlePreviewClick = this.handlePreviewClick.bind(this);
        this.handleThumbnailChange = this.handleThumbnailChange.bind(this);
    }

    componentDidUpdate(prevProps) {
        if (prevProps.guide.data.id !== this.props.guide.data.id) {
            this.props.resetGuideGroup();
            this.props.guide.data.id && this.props.fetchGuideGroup(this.props.guide.data.id);
            this.setState({
                isGuideGroupChanged: false,
                isModifying: false,
                selectedPrivacyLevel: this.props.guide.data.privacy_level,
                groupPath: '',
                previewUrl: `/${this.props.guide.data.thumbnail_url}`,
            });

            if (this.props.guide.data.privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_GROUP) {
                this.setState({
                    isGroupPath: true,
                });
            }
        }
    }

    componentWillUnmount() {
        this.props.resetGuideData();
        this.props.resetGuideGroup();
    }

    handleThumbnailChange = info => {
        this.setState({ isGuideGroupChanged: true });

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

    handleGuideGroupModalOpen() {
        this.setState({ isGuideGroupModalVisible: true, isGroupPath: false });
    }

    handleGuideGroupModalCancel() {
        this.setState({ isGuideGroupModalVisible: false, isGroupPath: true });
    }

    handleGuideGroupChange() {
        this.setState({ isGuideGroupChanged: true });
    }

    handleOnOk() {
        this.setState({ deleteGuideModalVisible: false });
        this.props.resetGuideData();
    }

    handleOnCancel() {
        this.setState({ deleteGuideModalVisible: false });
    }

    handleDeleteModalShow() {
        this.setState({ deleteGuideModalVisible: true });
    }

    handleViewClick() {
        this.props.history.push(`/arc/view/${this.props.guide.data.id}`);
    }

    handleSelectChange(value) {
        if (value === process.env.REACT_APP_PRIVACY_LEVEL_GROUP) {
            this.handleGuideGroupModalOpen();
        }
        this.setState({ selectedPrivacyLevel: value });
    }

    async handleSubmit(e) {
        e.preventDefault();
        this.setState({ isSubmitting: true });
        this.props.form.validateFields(async (err, value) => {
            const { company_id } = this.props.current_user.data;
            const { type, id: guide_id, creator_id, thumbnail_url } = this.props.guide.data;
            const formData = {
                ...value,
                creator_id,
                company_id,
                type,
                id: guide_id,
                privacy_level: this.state.selectedPrivacyLevel,
                thumbnail: this.state.previewUrl,
                time_created: new Date().toUTCString(),
                thumbnail_url,
            };
            console.log(thumbnail_url);
            if (!err) {
                if (this.state.selectedPrivacyLevel === process.env.REACT_APP_PRIVACY_LEVEL_GROUP) {
                    if (this.props.guide_group.data.length > 0) {
                        await axios.post(
                            '/api/guide_group_info',
                            { guide_id, groups: this.props.guide_group.data },
                            authorizeRequest(),
                        );
                    } else {
                        this.setState({
                            isModifying: false,
                            isSubmitting: false,
                            isGuideGroupChanged: false,
                        });
                        return notification.warning({
                            message: 'You must select at least one group for this ARC',
                        });
                    }
                } else {
                    const request = await axios.delete('/api/guide_group_info', {
                        headers: { Authorization: `Bearer ${fetchToken()}` },
                        data: { guide_id },
                    });
                    const { is_success } = request.data;
                    if (is_success) {
                        this.setState({ groupPath: '' });
                        this.props.resetGuideGroup();
                    }
                }
                const request = await axios.put('/api/arc', formData, authorizeRequest());
                const { is_success } = request.data;
                if (is_success) {
                    this.setState({
                        isModifying: false,
                        isSubmitting: false,
                        isGuideGroupChanged: false,
                    });
                    this.props.fetchGuideData(guide_id);
                    return notification.success({
                        message: 'ARC successfully modified',
                    });
                } else {
                    this.setState({
                        isModifying: false,
                        isSubmitting: false,
                        isGuideGroupChanged: false,
                    });
                    return notification.error({
                        message: 'Changes to ARC detail could not be saved',
                    });
                }
            }
        });
    }

    renderBtns() {
        const { id } = this.props.current_user.data;
        const { creator_id } = this.props.guide.data;
        return (
            <div>
                <React.Fragment>
                    {this.state.isModifying ? (
                        <Button
                            block
                            size="large"
                            className={styles.Button}
                            disabled={
                                (this.props.buttons.find(({ feature_id }) => feature_id === 1001) ||
                                    id === creator_id) &&
                                (this.props.form.isFieldsTouched() ||
                                    this.state.isGuideGroupChanged)
                                    ? false
                                    : true
                            }
                            htmlType="submit"
                            icon="save"
                            loading={this.state.isSubmitting}
                            type="primary"
                            onClick={e => this.handleSubmit(e)}
                        >
                            Save
                        </Button>
                    ) : (
                        <Button
                            block
                            size="large"
                            className={styles.Button}
                            disabled={
                                this.props.buttons.find(({ feature_id }) => feature_id === 1001) ||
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
                                    isGuideGroupChanged: false,
                                    selectedPrivacyLevel: this.props.guide.data.privacy_level,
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
                                this.props.buttons.find(({ feature_id }) => feature_id === 1002) ||
                                id === creator_id
                                    ? false
                                    : true
                            }
                            icon="delete"
                            type="danger"
                            onClick={this.handleDeleteModalShow}
                        >
                            Delete
                        </Button>
                    )}
                </React.Fragment>
            </div>
        );
    }

    renderLoading() {
        return <Loader delay={1000} height="100%" tip="" />;
    }

    renderDefaultMessage() {
        return <Typography>Select a row for detail</Typography>;
    }

    getPrivacyLevel(privacy_level) {
        if (privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_PUBLIC) {
            return <span>PUBLIC</span>;
        } else if (privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_COMPANY) {
            return <span>COMPANY</span>;
        } else if (privacy_level === process.env.REACT_APP_PRIVACY_LEVEL_PRIVATE) {
            return <span>PRIVATE</span>;
        } else {
            this.setState({ isGroupPath: true });
            return <span>GROUP</span>;
        }
    }

    async handleGroupPath() {
        let path = '';
        for (let i = 0; i < this.props.guide_group.data.length; i++) {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${this.props.guide_group.data[i]}`,
                authorizeRequest(),
            );
            path = request.data.path + '\n' + path;
            this.setState({ groupPath: path });
        }
    }

    renderGuideGroupList() {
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

    renderGuideDetail(data) {
        const { getFieldDecorator } = this.props.form;
        const uploadButton = (
            <div>
                <Icon type="plus" />
                <div className="ant-upload-text">Upload</div>
            </div>
        );
        return (
            <Form onSubmit={this.handleSubmit}>
                <div className={styles.UploadBox}>
                    <Upload
                        name="avatar"
                        accept=".jpg, .png, .jpeg"
                        showUploadList={true}
                        listType="picture-card"
                        disabled={!this.state.isModifying}
                        className="avatar-uploader"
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
                <Form.Item label="Title">
                    {getFieldDecorator('title', {
                        initialValue: data.title,
                        rules: this.state.isModifying
                            ? [{ required: true, message: 'Title is required' }]
                            : [],
                    })(<Input autoComplete="off" disabled={!this.state.isModifying} type="text" />)}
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
                                onClick={this.handleGuideGroupModalOpen}
                            />
                        )}
                    </div>
                </Form.Item>
                {this.props.guide_group.data.length > 0 && this.renderGuideGroupList()}
                <AssignGroupModal
                    visible={this.state.isGuideGroupModalVisible}
                    onCancel={this.handleGuideGroupModalCancel}
                    onGroupChange={this.handleGuideGroupChange}
                    handleGroupPath={this.handleGroupPath}
                    item={this.props.guide_group.data}
                    onFetchGroup={this.props.fetchGuideGroup}
                    onResetGroup={this.props.resetGuideGroup}
                    onChangeGroup={this.props.changeGuideGroup}
                    modalType="guide"
                />

                <Typography>
                    <Text strong>Type: </Text>
                    {data.type}
                </Typography>
                <Typography>
                    <Text strong>Creator: </Text>
                    {data.first_name} {data.last_name}
                </Typography>
                <Typography>
                    <Text strong>Steps: </Text>
                    {data.step_count || 0}
                </Typography>
                <Typography>
                    <Text strong>Time Created: </Text>
                    {data.time_created}
                </Typography>
                <Typography>
                    <Text strong>Time Updated: </Text>
                    {data.time_updated}
                </Typography>
                <Typography>
                    <Text strong>Downloads: </Text>
                    {data.download_count || 0}
                </Typography>
                <Typography>
                    <Text strong>Likes: </Text>
                    {data.like_count || 0}
                </Typography>
                <Typography>
                    <Text strong>Comments: </Text>
                    {data.comment_count || 0}
                </Typography>
            </Form>
        );
    }

    render() {
        const { data, is_fetching } = this.props.guide;
        return (
            <React.Fragment>
                <Card bodyStyle={style} className={styles.DetailCard} title="Detail">
                    {is_fetching && this.renderLoading()}
                    {!is_fetching && !data.id && this.renderDefaultMessage()}
                    <div className={styles.DetailContainer}>
                        {!is_fetching && data.id && this.renderGuideDetail(data)}
                        {!is_fetching && data.id && this.renderBtns()}
                    </div>
                </Card>
                <DeleteGuideModal
                    visible={this.state.deleteGuideModalVisible}
                    onOk={this.handleOnOk}
                    onCancel={this.handleOnCancel}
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

function mapStateToProps({ current_user, guide, guide_group }) {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
        guide,
        guide_group,
    };
}

export default withRouter(
    connect(mapStateToProps, {
        fetchGuideGroup,
        resetGuideGroup,
        resetGuideData,
        setDefaultGuidePrivacyLevel,
        changeGuideGroup,
        fetchGuideData,
    })(Form.create({ name: 'modify-arc' })(ARCDetailCard)),
);
