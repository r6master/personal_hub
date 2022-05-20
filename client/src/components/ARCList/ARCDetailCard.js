import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Form, Typography, Select, Input, notification } from 'antd';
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
import { IconButton, Stack } from '@mui/material';
import { InputDisplayNone, StackImage, DeleteButton } from './ARCStyle';
import { Delete as DeleteIcon, PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';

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
            thumbnail_url: null,
            thumbnail: null,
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
                thumbnail_url: `/${this.props.guide.data.thumbnail_url}`,
            });

            if (this.props.guide.data.privacy_level === this.props.privacy_level.group) {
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
        this.props.history.push(`/3da/view/${this.props.guide.data.id}`);
    }

    handleSelectChange(value) {
        if (value === this.props.privacy_level.group) {
            this.handleGuideGroupModalOpen();
        }
        this.setState({ selectedPrivacyLevel: value });
    }

    async handleSubmit(e) {
        e.preventDefault();
        this.setState({ isSubmitting: true });
        this.props.form.validateFields(async (err, value) => {
            const { company_id } = this.props.current_user.data;
            // const { type, id: guide_id, creator_id, thumbnail_url } = this.props.guide.data;
            const { id: guide_id, creator_id, thumbnail_url } = this.props.guide.data;
            const formData = {
                ...value,
                creator_id,
                company_id,
                type: '5c420b8c-6759-4dcd-ad0b-d82b16d08d77',
                id: guide_id,
                privacy_level: this.state.selectedPrivacyLevel,
                thumbnail: this.state.thumbnail,
                time_created: new Date().toUTCString(),
                thumbnail_url,
            };
            if (!err) {
                if (this.state.selectedPrivacyLevel === this.props.privacy_level.group) {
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
                        message: '3DA successfully modified',
                    });
                } else {
                    this.setState({
                        isModifying: false,
                        isSubmitting: false,
                        isGuideGroupChanged: false,
                    });
                    return notification.error({
                        message: 'Changes to 3DA detail could not be saved',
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

    getPrivacyLevel(level) {
        if (level === this.props.privacy_level.public) {
            return <span>PUBLIC</span>;
        } else if (level === this.props.privacy_level.company) {
            return <span>COMPANY</span>;
        } else if (level === this.props.privacy_level.private) {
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

    handleChangeThumbnail = prop => async event => {
        this.setState({
            [prop]: URL.createObjectURL(event.target.files[0]),
            thumbnail: await getBase64Async(event.target.files[0]),
            isGuideGroupChanged: true,
        });
    };

    handleThumbnailDelete = prop => event => {
        this.setState({
            [prop]: null,
            thumbnail: null,
            isGuideGroupChanged: true,
        });
    };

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
        // const uploadButton = (
        //     <div>
        //         <Icon type="plus" />
        //         <div className="ant-upload-text">Upload</div>
        //     </div>
        // );
        return (
            <Form onSubmit={this.handleSubmit}>
                <div className={styles.UploadBox}>
                    {this.state.isModifying ? (
                        <Stack style={StackImage}>
                            {/* <img
                                alt="item-thumbnail"
                                src={
                                    this.state.thumbnail_url === null
                                        ? '/icon/image.png'
                                        : this.state.thumbnail_url
                                }
                                className={styles.ThumbnailImage}
                            /> */}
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
                    ) : // <img
                    //     alt="attachment"
                    //     className={styles.ThumbnailImage}
                    //     src={
                    //         this.state.thumbnail_url === null
                    //             ? '/icon/image.png'
                    //             : this.state.thumbnail_url
                    //     }
                    // />
                    null}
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
            <div>{!is_fetching && data.id && this.renderGuideDetail(data)}</div>
            // <React.Fragment>
            //     <Card bodyStyle={style} className={styles.DetailCard}>
            //         {is_fetching && this.renderLoading()}
            //         {!is_fetching && !data.id && this.renderDefaultMessage()}
            //         <div className={styles.DetailContainer}>
            //             {!is_fetching && data.id && this.renderGuideDetail(data)}
            //             {!is_fetching && data.id && this.renderBtns()}
            //         </div>
            //     </Card>
            //     <DeleteGuideModal
            //         visible={this.state.deleteGuideModalVisible}
            //         onOk={this.handleOnOk}
            //         onCancel={this.handleOnCancel}
            //     />
            //     <AttachModal
            //         handleOnCancel={this.handlePreviewModalCancel}
            //         isVisible={this.state.previewModalVisible}
            //         type={this.state.previewType}
            //         url={this.state.previewUrl}
            //     />
            // </React.Fragment>
        );
    }
}

function mapStateToProps({ current_user, guide, guide_group, privacy_level }) {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
        guide,
        guide_group,
        privacy_level,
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
