import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import { Button, Stack } from '@mui/material';
import {
    setResource,
    resetResource,
    likeResource,
    resetResourceLike,
    setUsers,
    unlikeResource,
    changeResourceGroup,
    fetchResourceGroup,
    resetResourceGroup,
} from '../../actions';
import ContentTable from '../Content/List/ContentTable';
import PageLoading from '../Common/ETC/PageLoading';
import AddResourceModalTemp from './AddResourceModal';
import { Add, ChatBubble, Download, ThumbUpAlt, ThumbUpOffAlt } from '@mui/icons-material';
import Notification from '../Common/ETC/Notification';
import { checkTokenExpire } from '../../utils/auth';
import DetailCardContainer from '../Common/Card/DetailCardContainer';
import ResourceDetailContent from './ResourceDetailContent';
import MenuIcon from './MenuIcon';
import axios from 'axios';
import AssignGroupModal from '../Modals/AssignGroupModal';
import './Style/Resource.css';
import styles from './Style/Resource.module.css';

const ResourceList = (props) => {
    const dispatch = useDispatch();
    const history = useHistory();
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [groupPrivacyLevel, setGroupPrivacyLevel] = React.useState('');
    const resource_group = useSelector(state => state.resource_group);
    const resource = useSelector(state => state.resources.resource);
    const [isGroupModalVisible, setIsGroupModalVisible] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isGroupPath, setIsGroupPath] = React.useState(false);
    const [groupPath, setGroupPath] = React.useState('');
    const [searchParam, setSearchParam] = React.useState({
        type: 'model',
        keyword: null,
        sort_key: 'title',
        sort_order: 'DESC',
    });

    // Table related states
    const [selectedRow, setSelectedRow] = useState('');
    const [viewMode, setViewMode] = useState('listView');
    const [searchKeyword, setSearchKeyword] = useState('');

    // Add modal related states
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);

    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    const TABLABEL = [
        { label: 'Model', key: 'model' },
        { label: 'Video', key: 'video' },
        { label: 'Image', key: 'image' },
        { label: 'Audio', key: 'audio' },
        { label: 'PDF', key: 'pdf' },
    ];

    const COLUMNS = [
        {
            id: 'title',
            label: 'TITLE',
            minWidth: 300,
            maxWidth: 300,
            width: '15%',
            align: 'left',
        },
        {
            id: 'description',
            label: 'DESCRIPTION',
            minWidth: 150,
            maxWidth: 150,
            width: '15%',
            align: 'center',
        },
        {
            id: 'creator',
            label: 'CREATOR',
            maxWidth: 120,
            minWidth: 120,
            align: 'center',
        },
        {
            id: 'size',
            label: 'SIZE',
            maxWidth: 120,
            minWidth: 120,
            align: 'center',
        },
        {
            id: 'download_count',
            label: 'DOWNLOADS',
            maxWidth: 150,
            minWidth: 150,
            align: 'center',
        },
        {
            id: 'like_count',
            label: 'LIKES',
            maxWidth: 100,
            minWidth: 100,
            align: 'center',
        },
        {
            id: 'comment_count',
            label: 'COMMENTS',
            maxWidth: 100,
            minWidth: 100,
            align: 'center',
        },
    ];

    React.useEffect(() => {
        return () => {
            dispatch(resetResource());
        };
    }, []);

    React.useEffect(() => {
        if (privacy_level && privacy_level.length > 0)
            setGroupPrivacyLevel(
                privacy_level.find(element => element.level.toLowerCase() === 'group').id,
            );
    }, [privacy_level]);

    const handlePageLoad = () => {
        setIsLoading(prev => !prev);
    };

    const initParam = () => {
        let paramSearch = {
            ...searchParam,
            keyword: null,
        };
        setSearchParam(paramSearch);

        return { paramSearch };
    };

    const fetchContentAccess = async (contentType, contentID) => {
        const request = await axios.get(
            `/api/contents_additional_access?type=${contentType}&content_id=${contentID}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setUsers(result.users));
        }
    };

    // GROUP Asssignment related functions //
    const handleGroupModalOpen = () => {
        setIsAddModalVisible(false);
        setIsGroupModalVisible(true);
        setIsGroupPath(false);
    };

    const handleGroupModalCancel = () => {
        setIsAddModalVisible(true);
        setIsGroupModalVisible(false);
        setIsGroupPath(true);
    };

    const handleGroupChange = () => {};

    const handleGroupPath = () => {
        let path = '';

        resource_group.data.forEach(async group => {
            const request = await axios.get(
                `/api/group_hierarchy?group_id=${group}`,
                await checkTokenExpire(),
            );

            path = `${request.data.path} \n ${path}`;
            setGroupPath(path);
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleNotificationOpen = notification => {
        setNotification(notification);
    };

    const handleTypeChange = (event, newValue) => {
        let tempParams = initParam();
        let paramSearch = { ...tempParams.paramSearch, type: newValue };
        setSearchParam(paramSearch);
    };

    const handleSearch = async keyword => {
        let paramSearch = { ...searchParam, keyword: keyword };
        setSearchParam(paramSearch);
    };

    const handleKeywordChange = keyword => {
        setSearchKeyword(keyword);
    };

    const handleCancelSearch = async () => {};

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    const handleResourceItemClick = async (e, data) => {
        if (selectedRow === data.id) return;
        const request = await axios.get(`/api/resource?id=${data.id}`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setResource(result));
        }
        fetchContentAccess(data.type, data.id);
        setSelectedRow(data.id);
    };

    const handleDoubleClick = (id, type) => {
        if (type === 'bundle') {
        } else {
            history.push(`/resource/view/id=${id}&type=${type}`);
        }
    };

    const handleModalVisibility = () => {
        setIsAddModalVisible(!isAddModalVisible);
    };

    const handleAddResource = async values => {
        try {
            let request;
            if (values.privacy_level === groupPrivacyLevel && resource_group.data.length === 0) {
                setNotification({
                    open: true,
                    message: 'You must select at least one group for this resource',
                    type: 'warning',
                });
                return;
            }

            request = await axios.post(
                '/api/resource',
                {
                    company_id: values.company_id,
                    description: values.description,
                    privacy_level: values.privacy_level,
                    size: values.size,
                    title: values.title,
                    type: values.type,
                    updator_id: values.updator_id,
                    chapters: values.chapters,
                },
                await checkTokenExpire(),
            );
            const { is_success, result } = request.data;
            if (!is_success) {
                setNotification({
                    open: true,
                    message: 'Resource could not be added',
                    type: 'error',
                });
                return;
            }

            let formData = new FormData();
            formData.append('file', values.blob);
            formData.append('thumbnailFile', values.thumbnail_file);
            formData.append('id', result);
            formData.append('type', values.type);

            request = await axios.post('/api/uploadfile', formData, await checkTokenExpire());
            const upload_is_success = request.data.is_success;
            const error_message = request.data.message;

            if (!upload_is_success) {
                setNotification({
                    open: true,
                    message: 'Resource could not be added',
                    type: 'error',
                });
                return;
            }

            if (values.privacy_level === groupPrivacyLevel) {
                await axios.post(
                    '/api/resource_group_info',
                    {
                        resource_id: request.data.id,
                        groups: resource_group.data,
                    },
                    await checkTokenExpire(),
                );
            }
            dispatch(resetResource());
            handleResourceItemClick(null, { id: result });
            setSelectedRow('');
            setNotification({
                open: true,
                message: 'Resource has been added',
                type: 'success',
            });
        } catch (e) {
            setNotification({
                open: true,
                message: e.message,
                type: 'error',
            });
        }
    };

    return (
        <>
            <ContentTable
                    onRowClick={handleResourceItemClick}
                    onRowDoubleClick={handleDoubleClick}
                />
                <div className={styles.DetailCardHeight}>
                    <DetailCardContainer title={'Detail'} isContent={resource.id ? true : false}>
                        <ResourceDetailContent
                            onResourceItemClick={handleResourceItemClick}
                            onNotificationOpen={handleNotificationOpen}
                        />
                    </DetailCardContainer>
                </div>
                <AddResourceModalTemp
                    isOpen={isAddModalVisible}
                    onLoad={handlePageLoad}
                    onAddResource={handleAddResource}
                    onClose={handleModalVisibility}
                    onGroupModalOpen={handleGroupModalOpen}
                    resourceType={searchParam.type}
                />
                <AssignGroupModal
                    visible={isGroupModalVisible}
                    onCancel={handleGroupModalCancel}
                    onGroupChange={handleGroupChange}
                    handleGroupPath={handleGroupPath}
                    item={resource_group.data}
                    onFetchGroup={fetchResourceGroup}
                    onResetGroup={resetResourceGroup}
                    onChangeGroup={changeResourceGroup}
                    modalType="asset"
                />
                <Notification
                    visible={notification.open}
                    type={notification.type}
                    message={notification.message}
                    onClose={handleNotificationClose}
                />
                {isLoading && <PageLoading />}
        </>
    );
};

export default ResourceList;
