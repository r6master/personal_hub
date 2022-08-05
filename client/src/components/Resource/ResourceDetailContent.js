import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Delete, MoreVert, PhotoCamera } from '@mui/icons-material';
import {
    Input,
    IconButton,
    FormControl,
    Select,
    MenuItem,
    Avatar,
    AvatarGroup,
} from '@mui/material';
import { Document, Page, pdfjs } from 'react-pdf';
import { getBase64Async } from '../../utils/getBase64Async';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import {
    FormControlStyle,
    GroupButtonStyle,
    MenuPropsStyle,
    SelectStyle,
} from './Style/ResourceStyle';
import {
    changeResourceGroup,
    fetchResourceGroup,
    resetResourceGroup,
    deleteResource,
    fetchPrivacyLevelData,
} from '../../actions';
import axios from 'axios';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import AssignGroupModal from '../Modals/AssignGroupModal';
import UserAvatar from '../Common/ETC/UserAvatar';
import ResourceAccessModal from './ResourceAccessModal';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import MessageModal from '../Common/Modal/Message';
import './Style/Resource.css';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const ResourceDetailContent = props => {
    const { onNotificationOpen, onResourceItemClick } = props;
    const dispatch = useDispatch();
    const data = useSelector(state => state.resources.resource);
    const resources = useSelector(state => state.resources.resources);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const resource_group = useSelector(state => state.resource_group.data);
    const buttons = useSelector(state => state.current_user.data.menu.buttons);
    const accessList = useSelector(state => state.users.users);
    const [isVisible, setIsVisible] = useState(false);
    const [values, setValues] = useState({
        title: data?.title,
        description: data?.description,
        privacy_level: data?.privacy_level,
    });
    const [thumbnailUrl, setThumbnailUrl] = useState(null);
    const [thumbnail, setThumbnail] = useState(null);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [isModifying, setIsModifying] = useState(false);
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const [isEditing, setIsEditing] = useState(true);
    const [isGroupModalVisible, setIsGroupModalVisible] = useState(false);
    const [isGroupChanged, setIsGroupChanged] = useState(false);
    const [isGroupPath, setIsGroupPath] = useState(false);
    const [groupPath, setGroupPath] = useState('');
    const [modalMessage, setModelMessage] = React.useState({
        isOpen: false,
        title: '',
        message: null,
        targetObject: null,
    });

    useEffect(() => {
        dispatch(fetchPrivacyLevelData());
    }, []);

    useEffect(() => {
        let tempObject = {};
        privacy_level.map(element => {
            tempObject[element.level.toLowerCase()] = element.id;
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    useEffect(() => {
        dispatch(fetchPrivacyLevelData());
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
    }, [data, resources]);

    useEffect(() => {
        data.id && dispatch(fetchResourceGroup(data.id));
        dispatch(resetResourceGroup());
        setIsModifying(false);
        setGroupPath('');
    }, [data.id]);

    useEffect(() => {
        if (data.privacy_level === 'GROUP') setIsGroupPath(true);
    }, [data.privacy_level]);

    const handleInputChange = event => {
        const { name, value } = event.target;
        setIsEditing(true);

        if (value === 'GROUP') handleGroupModalOpen();

        setValues({
            ...values,
            [name]: value,
        });
    };

    const privacyLevelTextToUUID = level => {
        if (level === 'COMPANY') return privacyLevel.company;
        if (level === 'GROUP') return privacyLevel.group;
        if (level === 'PRIVATE') return privacyLevel.private;
        if (level === 'PUBLIC') return privacyLevel.public;
    };

    const handleChangeThumbnail = async event => {
        setThumbnailUrl(URL.createObjectURL(event.target.files[0]));
        setThumbnail(await getBase64Async(event.target.files[0]));
        setIsGroupChanged(true);
        setIsEditing(true);
    };

    const handleThumbnailDelete = event => {
        setThumbnailUrl('/icon/image.png');
        setThumbnail(null);
        setIsEditing(true);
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

        resource_group.forEach(async group => {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${group}`,
                await checkTokenExpire(),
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
                    <label htmlFor="assignedGroup" className="SmallTitle">
                        Assigned Group:
                    </label>
                    <span id="assignedGroup">{processGroupPath()}</span>
                </div>
            )
        );
    };

    const editGroupInfo = async () => {
        const { id } = data;

        if (values.privacy_level !== 'GROUP') {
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

        if (resource_group.length > 0) {
            await axios.post(
                '/api/resource_group_info',
                { resource_id: id, groups: resource_group },
                await checkTokenExpire(),
            );
        } else {
            setIsModifying(false);
            setIsEditing(true);
        }
    };
    ///////

    const handleSave = async () => {
        const { title, description } = values;
        const { id, thumbnail_url, type } = data;

        const privacyLevelUUID = privacyLevelTextToUUID(values.privacy_level);

        const formData = {
            title,
            description,
            privacy_level: privacyLevelUUID,
            id,
            type,
            thumbnail,
            thumbnail_url,
            time_updated: new Date().toUTCString(),
        };

        editGroupInfo();

        const request = await axios.put('/api/resource', formData, await checkTokenExpire());
        const { is_success, result } = request.data;

        if (is_success) {
            setIsModifying(false);
            setIsEditing(true);
            onResourceItemClick(null, { id: result });
            onNotificationOpen({
                open: true,
                message: 'Resource successfully updated',
                type: 'success',
            });
        } else {
            setIsModifying(false);
            setIsEditing(true);
            onNotificationOpen({
                open: true,
                message: 'Resource could not be modified',
                type: 'error',
            });
        }
    };

    const handleEditClick = () => {
        setIsModifying(!isModifying);
        setIsEditing(false);
    };

    const handleCancelClick = () => {
        setIsModifying(false);
        setValues({});
    };

    const handleDeleteModalOpen = () => {
        setModelMessage({
            isOpen: true,
            title: 'Remove User',
            message: (
                <>
                    <WarningAmberIcon fontSize="small" color="warning" />
                    <label>Are you sure you want to delete this resource?</label>
                </>
            ),
            onClick: () => handleRemoveResource(data),
            targetObject: `Resource: ${data.title}`,
            okButtonColor: '#FF3B3B',
            okButtonName: 'Delete',
            okIcon: <DeleteIcon />,
        });
    };

    const handleRemoveResource = async resource => {
        const request = await axios.delete('/api/resource', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: resource.id },
        });
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(deleteResource(result));
            onNotificationOpen({
                open: true,
                message: 'Resource has been deleted successfully',
                type: 'success',
            });
        } else {
            onNotificationOpen({
                open: true,
                message: 'Resource could not be deleted',
                type: 'error',
            });
        }
        handleCloseMessageModal();
    };

    const handleCloseMessageModal = async () => {
        setModelMessage({ ...MessageModal, isOpen: false });
    };

    const handleModalVisibility = () => {
        setIsVisible(!isVisible);
        setIsEditing(true);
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
                                <IconButton onClick={handleThumbnailDelete} component="span">
                                    <Delete />
                                </IconButton>
                            </span>
                        )}
                    </div>
                );

            default:
                return (
                    <div className="ThumbnailBox">
                        <img alt="attachment" src={thumbnailUrl} />
                    </div>
                );
        }
    };

    const renderResourceDetail = data => {
        return (
            <>
                <form>
                    <div className="DetailInput">
                        <label className="SmallTitle" htmlFor="title">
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
                        <label className="SmallTitle" htmlFor="description">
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
                        <label className="SmallTitle" htmlFor="privacy_level">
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
                                <MenuItem value={'PUBLIC'}>PUBLIC</MenuItem>
                                <MenuItem value={'COMPANY'}>COMPANY</MenuItem>
                                <MenuItem value={'GROUP'}>GROUP</MenuItem>
                                <MenuItem value={'PRIVATE'}>PRIVATE</MenuItem>
                            </Select>
                            {values.privacy_level === 'GROUP' && (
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
                    {resource_group.length > 0 && renderGroupList()}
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
                                currentUserID === data.creator_id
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
                                currentUserID === data.creator_id
                                    ? false
                                    : true
                            }
                            onClick={handleDeleteModalOpen}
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
            <div className="ContentAccess">
                <div className="ContentAccessTop">
                    <span className="SmallTitle">Additional Access</span>

                    {isModifying && (
                        <ButtonBaseFrame
                            title="Manage Access"
                            width={'150px'}
                            baseColor={'#1890FF'}
                            fontColor={'white'}
                            height={'35px'}
                            onClick={handleModalVisibility}
                            isDisabled={!isModifying}
                        />
                    )}
                </div>
                <div className="ContentAccessBottom">
                    {accessList && (
                        <>
                            <AvatarGroup>
                                {accessList.map(user => (
                                    <UserAvatar user={user} key={user.id} />
                                ))}
                            </AvatarGroup>
                            {accessList.length !== 0 && (
                                <Avatar
                                    alt="total users"
                                    sx={{
                                        width: '32px',
                                        height: '32px',
                                    }}
                                >
                                    {`+${accessList.length}`}
                                </Avatar>
                            )}
                        </>
                    )}
                </div>
            </div>
            {renderButtons()}
            {resource_group && (
                <AssignGroupModal
                    visible={isGroupModalVisible}
                    onCancel={handleGroupModalCancel}
                    onGroupChange={handleGroupChange}
                    handleGroupPath={handleGroupPath}
                    item={resource_group}
                    onFetchGroup={fetchResourceGroup}
                    onResetGroup={resetResourceGroup}
                    onChangeGroup={changeResourceGroup}
                    modalType="asset"
                />
            )}
            {data && (
                <MessageModal
                    title={modalMessage.title}
                    message={modalMessage.message}
                    targetObject={modalMessage.targetObject}
                    visible={modalMessage.isOpen}
                    width="25rem"
                    onClick={modalMessage.onClick}
                    onClose={handleCloseMessageModal}
                    cancelIcon={<CloseIcon />}
                    okIcon={modalMessage.okIcon}
                    okButtonName={modalMessage.okButtonName}
                    okButtonColor={modalMessage.okButtonColor}
                />
            )}
            <ResourceAccessModal
                isOpen={isVisible}
                onClick={handleModalVisibility}
                onClose={handleModalVisibility}
            />
        </>
    );
};

export default ResourceDetailContent;
