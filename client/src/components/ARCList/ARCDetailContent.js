/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import DeleteGuideModal from '../Modals/DeleteGuideModal';
import Notification from '../Common/ETC/Notification';
import AssignGroupModal from '../Modals/AssignGroupModal';
import ARCAccess from './ARCAccess';
import { FormControl, Select, MenuItem, IconButton } from '@mui/material';
import { CameraAlt, Delete, MoreVert } from '@mui/icons-material';
import axios from 'axios';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import { getBase64Async } from '../../utils/getBase64Async';
import {
    changeGuideGroup,
    fetchGuideData,
    fetchGuideGroup,
    resetGuideData,
    resetGuideGroup,
    resetUpdateGuideList,
    updateGuideList,
} from '../../actions';
import {
    formControlStyle,
    guideGroupButtonStyle,
    menuPropsStyle,
    selectStyle,
} from './Styles/ARCStyle';
import './Styles/ARC.css';
const ARCDetailContent = props => {
    // const { data } = props;

    const dispatch = useDispatch();
    const data = useSelector(state => state.guide.data);

    const [values, setValues] = useState({
        title: data?.title,
        description: data?.description,
        privacy_level: data?.privacy_level,
    });

    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const current_user = useSelector(state => state.current_user);
    const buttons = useSelector(state => state.current_user.data.menu.buttons);
    const guide_group = useSelector(state => state.guide_group);
    const [privacyLevel, setPrivacyLevel] = useState({});
    const [isModifying, setIsModifying] = useState(false);
    const [isEditing, setIsEditing] = useState(true);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [isGuideGroupModalVisible, setIsGuideGroupModalVisible] = useState(false);
    const [isGroupPath, setIsGroupPath] = useState(false);
    const [groupPath, setGroupPath] = useState('');
    const [thumbnail, setThumbnail] = useState(null);
    const [thumbnail_url, setThumbnail_url] = useState(null);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        let tempObject = {};
        privacy_level.map(element => {
            tempObject[element.level.toLowerCase()] = element.id;
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    useEffect(() => {
        data.id && dispatch(fetchGuideGroup(data.id));
        dispatch(resetGuideGroup());
        setIsModifying(false);
        setGroupPath('');
    }, [data.id]);

    useEffect(() => {
        setThumbnail_url(data.thumbnail_url);
        setValues({
            title: data.title,
            description: data.description,
            privacy_level: data.privacy_level,
        });
    }, [data]);

    useEffect(() => {
        if (data.privacy_level === privacyLevel.group) setIsGroupPath(true);
    }, [data.privacy_level]);

    useEffect(() => {
        return () => {
            dispatch(resetGuideData());
            dispatch(resetGuideGroup());
        };
    }, []);

    const handleInputChange = event => {
        const { name, value } = event.target;
        setIsEditing(true);

        if (value === privacyLevel.group) handleGuideGroupModalOpen();

        setValues({
            ...values,
            [name]: value,
        });
    };

    const handleEditClick = () => {
        setIsModifying(!isModifying);
        setIsEditing(false);
    };

    const handleCancelClick = () => {
        setIsModifying(false);
        setValues({});
    };

    const onClickDelete = () => {
        setIsDeleteModalVisible(!isDeleteModalVisible);
    };

    const handleOnOk = () => {
        setIsDeleteModalVisible(!isDeleteModalVisible);
        resetGuideData();
    };

    const handleOnCancel = () => {
        setIsDeleteModalVisible(false);
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    // GROUP Asssignment related functions //
    const handleGuideGroupModalOpen = () => {
        setIsGuideGroupModalVisible(true);
        setIsGroupPath(false);
    };

    const handleGuideGroupModalCancel = () => {
        setIsGuideGroupModalVisible(false);
        setIsGroupPath(true);
    };

    const handleGuideGroupChange = () => {
        setIsEditing(true);
    };

    const handleGroupPath = () => {
        let path = '';

        guide_group.data.forEach(async group => {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${group}`,
                await checkTokenExpire(),
            );

            path = `${request.data.path} \n ${path}`;
            setGroupPath(path);
        });
    };

    const renderGuideGroupList = () => {
        if (groupPath === '') handleGroupPath();

        return (
            isGroupPath &&
            groupPath !== '' && (
                <div className="AssignedGroup">
                    <label htmlFor="assignedGroup" className="SmallTitle">
                        Assigned Group:
                    </label>
                    <span id="assignedGroup">
                        {groupPath
                            .split('\n')
                            .sort()
                            .map(line => {
                                return (
                                    <span key={line}>
                                        {line}
                                        <br />
                                    </span>
                                );
                            })}
                    </span>
                </div>
            )
        );
    };

    const editGroupInfo = async () => {
        const { id } = data;

        if (values.privacy_level !== privacyLevel.group) {
            const request = await axios.delete('/api/guide_group_info', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { id },
            });
            const { is_success } = request.data;

            if (!is_success) return;

            setGroupPath('');
            dispatch(resetGuideGroup());
            return;
        }

        if (guide_group.data.length > 0) {
            await axios.post(
                '/api/guide_group_info',
                { guide_id: id, groups: guide_group.data },
                await checkTokenExpire(),
            );
        } else {
            setIsModifying(false);
            setIsEditing(true);
        }
    };
    ////////

    const handleSave = async () => {
        const modelTypeId = '5c420b8c-6759-4dcd-ad0b-d82b16d08d77';

        // e.preventDefault();
        const { title, description } = values;
        const { company_id } = current_user.data;
        const { id, creator_id, thumbnail_url } = data;

        const formData = {
            creator_id,
            company_id,
            type: modelTypeId,
            id,
            privacy_level: values.privacy_level,
            title,
            description,
            thumbnail_url,
            thumbnail,
        };

        editGroupInfo();

        const request = await axios.put('/api/arc', formData, await checkTokenExpire());
        const { is_success } = request.data;

        if (is_success) {
            dispatch(updateGuideList());
            setIsModifying(false);
            setIsEditing(true);
            fetchGuideData(id);

            setNotification({
                open: true,
                message: '3DA successfully modified',
                type: 'success',
            });
            // initialValues.current = values;

            dispatch(resetUpdateGuideList());
        } else {
            setIsModifying(false);
            setIsEditing(true);
            setNotification({
                open: true,
                message: 'Changes to 3DA detail could not be saved',
                type: 'error',
            });
        }
    };

    const handleThumbnailChange = async event => {
        setThumbnail_url(URL.createObjectURL(event.target.files[0]));
        setThumbnail(await getBase64Async(event.target.files[0]));
        setIsEditing(true);
    };

    const handleThumbnailDelete = event => {
        setThumbnail_url(null);
        setThumbnail(null);
        setIsEditing(true);
    };

    const renderThumbnailBox = () => {
        return (
            <>
                {data.thumbnail_url !== undefined && (
                    <div className="ThumbnailContainer">
                        <div className="ThumbnailBox">
                            <img
                                alt="item-thumbnail"
                                src={
                                    thumbnail_url === null ? '/icon/image.png' : `/${thumbnail_url}`
                                }
                            />
                        </div>
                        {isModifying && (
                            <div className="ThumbnailButtons">
                                <label htmlFor="icon-button-file">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        id="icon-button-file"
                                        style={{ display: 'none' }}
                                        onChange={handleThumbnailChange}
                                    />
                                    <IconButton aria-label="upload picture" component="span">
                                        <CameraAlt sx={{ color: 'blue' }} />
                                    </IconButton>
                                </label>
                                <IconButton component="span" onClick={handleThumbnailDelete}>
                                    <Delete sx={{ color: 'red' }} />
                                </IconButton>
                            </div>
                        )}
                    </div>
                )}
            </>
        );
    };

    const renderGuideDetail = data => {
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
                            value={values.description}
                            disabled={!isModifying}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="DetailInput">
                        <label className="SmallTitle" htmlFor="privacy_level">
                            Privacy Level:
                        </label>

                        <FormControl size="small" disabled={!isModifying} sx={formControlStyle}>
                            <Select
                                value={values.privacy_level}
                                onChange={handleInputChange}
                                sx={selectStyle}
                                MenuProps={menuPropsStyle}
                                name={'privacy_level'}
                            >
                                <MenuItem value={privacyLevel.public}>PUBLIC</MenuItem>
                                <MenuItem value={privacyLevel.company}>COMPANY</MenuItem>
                                <MenuItem value={privacyLevel.group}>GROUP</MenuItem>
                                <MenuItem value={privacyLevel.private}>PRIVATE</MenuItem>
                            </Select>
                            {values.privacy_level === privacyLevel.group && (
                                <IconButton
                                    onClick={handleGuideGroupModalOpen}
                                    disabled={!isModifying}
                                    sx={guideGroupButtonStyle}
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
                    {guide_group.data.length > 0 && renderGuideGroupList()}
                    <span>
                        <strong>Type: </strong>
                        {data.type}
                    </span>
                    <span>
                        <strong>Creator: </strong>
                        {`${data.first_name} ${data.last_name}`}
                    </span>
                    <span>
                        <strong>Steps: </strong>
                        {data.step_count || 0}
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
                            height={'2.5rem'}
                            isDisabled={!isEditing}
                            onClick={handleSave}
                        />
                    ) : (
                        <ButtonBaseFrame
                            baseColor={'#3FA9FF'}
                            fontColor={'#fff'}
                            title="Edit"
                            width={'100%'}
                            height={'2.5rem'}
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
                            height={'2.5rem'}
                            onClick={handleCancelClick}
                        />
                    ) : (
                        <ButtonBaseFrame
                            baseColor={'#FF4d4f'}
                            fontColor={'#fff'}
                            title="Delete"
                            width={'100%'}
                            height={'2.5rem'}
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
            {renderThumbnailBox()}
            {privacyLevel.public && renderGuideDetail(data)}
            <ARCAccess isModifying={isModifying} />
            {renderButtons()}
            <DeleteGuideModal
                visible={isDeleteModalVisible}
                onOk={handleOnOk}
                onCancel={handleOnCancel}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
            {guide_group.data && (
                <AssignGroupModal
                    visible={isGuideGroupModalVisible}
                    onCancel={handleGuideGroupModalCancel}
                    onGroupChange={handleGuideGroupChange}
                    handleGroupPath={handleGroupPath}
                    item={guide_group.data}
                    onFetchGroup={fetchGuideGroup}
                    onResetGroup={resetGuideGroup}
                    onChangeGroup={changeGuideGroup}
                    modalType="guide"
                />
            )}
        </>
    );
};

export default ARCDetailContent;
