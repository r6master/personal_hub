import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import './Style/Resource.css';
import { Delete, MoreVert, PhotoCamera } from '@mui/icons-material';
import { Input, IconButton, FormControl, Select, MenuItem } from '@mui/material';
import { Document, Page, pdfjs } from 'react-pdf';
import { getBase64Async } from '../../utils/getBase64Async';
import { authorizeRequest, fetchToken } from '../../utils/token';
import {
    DeleteButton,
    FormControlStyle,
    GroupButtonStyle,
    MenuPropsStyle,
    SelectStyle,
} from './Style/ResourceStyle';

import {
    changeResourceGroup,
    fetchResourceData,
    fetchResourceGroup,
    resetResourceData,
    resetResourceGroup,
    resetUpdateGuideList,
    resetUpdateResource,
    updateResource,
} from '../../actions';
import axios from 'axios';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import Notification from '../Common/ETC/Notification';
import DeleteContentModal from '../Modals/DeleteContentModal';
import AssignGroupModal from '../Modals/AssignGroupModal';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const ResourceDetailContent = props => {
    // const { data } = props;

    const dispatch = useDispatch();
    const data = useSelector(state => state.resource.data);
    const privacy_level = useSelector(state => state.privacy_level);
    const current_user = useSelector(state => state.current_user);
    const resource_group = useSelector(state => state.resource_group);
    const buttons = useSelector(state => state.current_user.data.menu.buttons);

    const [values, setValues] = useState({
        title: data?.title,
        description: data?.description,
        privacy_level: data?.privacy_level,
    });
    const [thumbnailUrl, setThumbnailUrl] = useState(null);
    const [thumbnail, setThumbnail] = useState(null);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [isModifying, setIsModifying] = useState(false);
    const [isEditing, setIsEditing] = useState(true);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [isGroupModalVisible, setIsGroupModalVisible] = useState(false);
    const [isGroupChanged, setIsGroupChanged] = useState(false);
    const [isGroupPath, setIsGroupPath] = useState(false);
    const [groupPath, setGroupPath] = useState('');
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        setThumbnailUrl(
            data.type === 'image'
                ? `${data.url}`
                : data.thumbnail_url
                ? `${data.thumbnail_url}`
                : '/icon/image.png',
        );
        setPdfUrl(data.url);
        setValues({
            title: data.title,
            description: data.description,
            privacy_level: data.privacy_level,
        });
    }, [data]);

    useEffect(() => {
        data.id && dispatch(fetchResourceGroup(data.id));
        dispatch(resetResourceGroup());
        setIsModifying(false);
        setGroupPath('');
    }, [data.id]);

    useEffect(() => {
        if (data.privacy_level === privacy_level.group) setIsGroupPath(true);
    }, [data.privacy_level]);

    const handleInputChange = event => {
        const { name, value } = event.target;
        setIsEditing(true);

        if (value === privacy_level.group) handleGroupModalOpen();

        setValues({
            ...values,
            [name]: value,
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleChangeThumbnail = async event => {
        setThumbnailUrl(URL.createObjectURL(event.target.files[0]));
        setThumbnail(await getBase64Async(event.target.files[0]));
        setIsGroupChanged(true);
        setIsEditing(true);
    };

    const handleThumbnailDelete = event => {
        setThumbnailUrl(null);
        setThumbnail(null);
        isGroupChanged(true);
    };

    // GROUP Asssignment related functions //
    const handleGroupModalOpen = () => {
        setIsGroupModalVisible(true);
        setIsGroupPath(false);
    };

    const handleGroupModalCancel = () => {
        setIsGroupModalVisible(false);
        setIsGroupPath(true);
    };

    const handleGroupChange = () => {
        setIsEditing(true);
    };

    const handleGroupPath = () => {
        let path = '';

        resource_group.data.forEach(async group => {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${group}`,
                authorizeRequest(),
            );

            path = `${request.data.path} \n ${path}`;
            setGroupPath(path);
        });
    };

    const renderGroupList = () => {
        if (groupPath === '') handleGroupPath();

        const processGroupPath = () => {
            return groupPath
                .split('\n')
                .sort()
                .map(line => {
                    return (
                        <span key={line}>
                            {line}
                            <br />
                        </span>
                    );
                });
        };

        return (
            isGroupPath &&
            groupPath !== '' && (
                <div className="AssignedGroup">
                    <label htmlFor="assignedGroup" className="H8">
                        Assigned Group:
                    </label>
                    <span id="assignedGroup">{processGroupPath()}</span>
                </div>
            )
        );
    };

    const editGroupInfo = async () => {
        const { id } = data;

        if (values.privacy_level !== privacy_level.group) {
            const request = await axios.delete('/api/resource_group_info', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { id },
            });
            const { is_success } = request.data;

            if (!is_success) return;

            setGroupPath('');
            dispatch(resetResourceGroup());
            return;
        }

        if (resource_group.data.length > 0) {
            await axios.post(
                '/api/resource_group_info',
                { resource_id: id, groups: resource_group.data },
                authorizeRequest(),
            );
        } else {
            setIsModifying(false);
            setIsEditing(true);
        }
    };
    ///////

    const handleSave = async () => {
        const { title, description, privacy_level } = values;
        const { id, thumbnail_url, type } = data;

        const formData = {
            title,
            description,
            privacy_level,
            id,
            type,
            thumbnail,
            thumbnail_url,
            time_updated: new Date().toUTCString(),
        };

        editGroupInfo();

        const request = await axios.put('/api/resource', formData, authorizeRequest());
        const { is_success } = request.data;

        if (is_success) {
            dispatch(updateResource());

            setIsModifying(false);
            setIsEditing(true);
            resetUpdateResource();

            setNotification({
                open: true,
                message: 'Resource successfully updated',
                type: 'success',
            });

            // initialValues.current = values;

            dispatch(resetUpdateGuideList());
            dispatch(fetchResourceData(id, privacy_level));
        } else {
            setIsModifying(false);
            setIsEditing(true);
            setNotification({
                open: true,
                message: 'Resource could not be modified',
                type: 'error',
            });
        }
    };

    const handleOnOk = () => {
        setIsDeleteModalVisible(!isDeleteModalVisible);
        resetResourceData();
    };

    const handleOnCancel = () => {
        setIsDeleteModalVisible(false);
    };

    const handleEditClick = () => {
        setIsModifying(!isModifying);
        setIsEditing(false);
    };

    const handleCancelClick = () => {
        setIsModifying(false);
        // setValues(initialValues.current);
        setValues({});
    };

    const onClickDelete = () => {
        setIsDeleteModalVisible(!isDeleteModalVisible);
    };

    const renderFileSize = () => {
        const { size } = data;
        const sizeInMb = (parseInt(size) / (1024 * 1024)).toFixed(2);
        const sizeInKb = (parseInt(size) / 1024).toFixed(2);
        if (size) {
            return (
                <span>
                    <strong>Size: </strong>
                    {sizeInKb > 1024 ? `${sizeInMb} MB` : `${sizeInKb} KB`}
                </span>
            );
        } else {
            return (
                <span>
                    <strong>Size: </strong> N/A
                </span>
            );
        }
    };

    const renderThumbnail = dataType => {
        switch (dataType) {
            case 'pdf':
                return (
                    <div className="ThumbnailBox">
                        <Document file={`${pdfUrl}`} width={200} height={300}>
                            <Page key={`page_1`} pageNumber={1} width={200} height={300} />
                        </Document>
                    </div>
                );

            case 'model':
                return (
                    <div className="ThumbnailBox">
                        <img alt="resource-thumbnail" src={thumbnailUrl} />
                        {isModifying && (
                            <span className="ThumbnailButtons">
                                <label htmlFor="icon-button-file">
                                    <Input
                                        accept="image/*"
                                        id="icon-button-file"
                                        type="file"
                                        onChange={handleChangeThumbnail}
                                        style={{ display: 'none' }}
                                    />
                                    <IconButton
                                        color="primary"
                                        aria-label="upload picture"
                                        component="span"
                                    >
                                        <PhotoCamera sx={{ color: 'blue' }} />
                                    </IconButton>
                                </label>
                                <IconButton
                                    style={DeleteButton}
                                    onClick={handleThumbnailDelete}
                                    component="span"
                                >
                                    <Delete />
                                </IconButton>
                            </span>
                        )}
                    </div>
                );

            default:
                return (
                    <div className="ThumbnailBox">
                        <img
                            alt="attachment"
                            // className={styles.ThumbnailImage}
                            src={thumbnailUrl}
                        />
                    </div>
                );
        }
    };

    const renderResourceDetail = data => {
        return (
            <>
                <form>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="title">
                            Title:
                        </label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={values.title}
                            disabled={!isModifying}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="description">
                            Description:
                        </label>
                        <input
                            type="text"
                            id="description"
                            name="description"
                            value={values.description === null ? '' : values.description}
                            disabled={!isModifying}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="DetailInput">
                        <label className="H8" htmlFor="privacy_level">
                            Privacy Level:
                        </label>

                        <FormControl size="small" disabled={!isModifying} sx={FormControlStyle}>
                            <Select
                                value={values.privacy_level}
                                onChange={handleInputChange}
                                sx={SelectStyle}
                                MenuProps={MenuPropsStyle}
                                name={'privacy_level'}
                            >
                                <MenuItem value={privacy_level.public}>PUBLIC</MenuItem>
                                <MenuItem value={privacy_level.company}>COMPANY</MenuItem>
                                <MenuItem value={privacy_level.group}>GROUP</MenuItem>
                                <MenuItem value={privacy_level.private}>PRIVATE</MenuItem>
                                {/* <MenuItem value={privacy_level.public}>PUBLIC</MenuItem>
                                <MenuItem value={privacy_level.company}>COMPANY</MenuItem>
                                <MenuItem value={privacy_level.group}>GROUP</MenuItem>
                                <MenuItem value={privacy_level.private}>PRIVATE</MenuItem> */}
                            </Select>
                            {values.privacy_level === privacy_level.group && (
                                <IconButton
                                    onClick={handleGroupModalOpen}
                                    disabled={!isModifying}
                                    sx={GroupButtonStyle}
                                    component="div"
                                    size="small"
                                >
                                    <MoreVert />
                                </IconButton>
                            )}
                        </FormControl>
                    </div>
                </form>
                <div className="DetailInfo">
                    {resource_group.data.length > 0 && renderGroupList()}
                    <span>
                        <strong>Type: </strong>
                        {data.type}
                    </span>
                    {renderFileSize()}
                    <span>
                        <strong>Creator: </strong>
                        {`${data.first_name} ${data.last_name}`}
                    </span>

                    <span>
                        <strong>Time Created: </strong>
                        {data.time_created}
                    </span>
                    <span>
                        <strong>Time Updated: </strong>
                        {data.time_updated}
                    </span>
                    <span>
                        <strong>Downloads: </strong>
                        {data.download_count || 0}
                    </span>
                    <span>
                        <strong>Likes: </strong>
                        {data.like_count || 0}
                    </span>
                    <span>
                        <strong>Comments: </strong>
                        {data.comment_count || 0}
                    </span>
                </div>
            </>
        );
    };

    const renderButtons = () => {
        return (
            <div className="DetailButtonBox">
                <>
                    {isModifying ? (
                        <ButtonBaseFrame
                            baseColor={'#3FA9FF'}
                            fontColor={'#fff'}
                            title="Save"
                            width={'100%'}
                            height={'40px'}
                            isDisabled={!isEditing}
                            onClick={handleSave}
                        />
                    ) : (
                        <ButtonBaseFrame
                            baseColor={'#3FA9FF'}
                            fontColor={'#fff'}
                            title="Edit"
                            width={'100%'}
                            height={'40px'}
                            isDisabled={
                                buttons.find(({ feature_id }) => feature_id === 1001) ||
                                current_user.data.id === data.creator_id
                                    ? false
                                    : true
                            }
                            onClick={handleEditClick}
                        />
                    )}
                </>
                <>
                    {isModifying ? (
                        <ButtonBaseFrame
                            title="Cancel"
                            width={'100%'}
                            height={'40px'}
                            onClick={handleCancelClick}
                        />
                    ) : (
                        <ButtonBaseFrame
                            baseColor={'#FF4d4f'}
                            fontColor={'#fff'}
                            title="Delete"
                            width={'100%'}
                            height={'40px'}
                            isDisabled={
                                buttons.find(({ feature_id }) => feature_id === 1002) ||
                                current_user.data.id === data.creator_id
                                    ? false
                                    : true
                            }
                            onClick={onClickDelete}
                        />
                    )}
                </>
            </div>
        );
    };

    return (
        <>
            {data.type && <div className="ThumbnailContainer">{renderThumbnail(data.type)}</div>}
            {renderResourceDetail(data)}
            {renderButtons()}
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
            <DeleteContentModal
                visible={isDeleteModalVisible}
                onOk={handleOnOk}
                onCancel={handleOnCancel}
            />
            {resource_group.data && (
                <AssignGroupModal
                    visible={isGroupModalVisible}
                    onCancel={handleGroupModalCancel}
                    onGroupChange={handleGroupChange}
                    handleGroupPath={handleGroupPath}
                    item={resource_group.data}
                    onFetchGroup={fetchResourceGroup}
                    onResetGroup={resetResourceGroup}
                    onChangeGroup={changeResourceGroup}
                    modalType="guide"
                />
            )}
        </>
    );
};

export default ResourceDetailContent;
