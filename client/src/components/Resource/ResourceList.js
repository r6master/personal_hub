import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import { Tabs, Tab, IconButton, Button, Stack } from '@mui/material';
import {
    setResources,
    resetResources,
    setResource,
    resetResource,
    likeResource,
    resetResourceLike,
    setUsers,
    unlikeResource,
    changeResourceGroup,
    fetchResourceGroup,
    resetResourceGroup,
    // updateResource,
} from '../../actions';
import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import ViewMode from '../Common/Button/ViewMode';
import CardView from '../Common/Card/CardView';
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

const ResourceList = () => {
    const dispatch = useDispatch();
    const history = useHistory();
    const currentUserID = useSelector(state => state.current_user.data.id);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [groupPrivacyLevel, setGroupPrivacyLevel] = React.useState('');
    const resource_group = useSelector(state => state.resource_group);
    const resource = useSelector(state => state.resources.resource);
    const resources = useSelector(state => state.resources.resources);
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
    const [pageParam, setPageParam] = React.useState({
        limit: 10,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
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
        fetchResources(searchParam, pageParam);
        return () => {
            dispatch(resetResources());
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
        let paramPage = {
            ...pageParam,
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
        };
        setSearchParam(paramSearch);
        setPageParam(paramPage);

        return { paramSearch, paramPage };
    };

    const fetchResources = async (paramSearch, paramPage) => {
        const request = await axios.get(
            `/api/resources?type=${paramSearch.type}&keyword=${paramSearch.keyword}&page=${paramPage.currentPage}&limit=${paramPage.limit}&sort_key=${paramSearch.sort_key}&sort_order=${paramSearch.sort_order}`,
            await checkTokenExpire(),
        );
        const { is_success, result, message } = request.data;
        if (is_success) {
            dispatch(resetResources());
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / parseInt(result.limit)),
                currentPage: parseInt(result.page),
            });
            dispatch(setResources(result.resources));
        } else {
        }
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
        fetchResources(paramSearch, tempParams.paramPage);
        setSearchParam(paramSearch);
    };

    const handleSearch = async keyword => {
        let paramSearch = { ...searchParam, keyword: keyword };
        setSearchParam(paramSearch);
        fetchResources(paramSearch, pageParam);
    };

    const handleKeywordChange = keyword => {
        setSearchKeyword(keyword);
    };

    const handleCancelSearch = async () => {
        fetchResources(searchParam, pageParam);
    };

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
        history.push(`/resource/view/id=${id}&type=${type}`);
    };

    const handleModalVisibility = () => {
        setIsAddModalVisible(!isAddModalVisible);
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        fetchResources(searchParam, result);
        setPageParam(result);
    };

    const handleChangeSort = (sortKey, sortOrder) => {
        let paramSearch = {
            ...searchParam,
            sort_key: sortKey === 'creator' ? 'first_name' : sortKey,
            sort_order: sortOrder,
        };
        fetchResources(paramSearch, pageParam);
        setSearchParam(paramSearch);
    };

    const renderCardActions = cardData => {
        const { download_count, like_count, comment_count, id, is_liked } = cardData;

        return (
            <>
                <Button variant="text" startIcon={<Download />}>
                    {download_count}
                </Button>
                {is_liked ? (
                    <Button
                        variant="text"
                        startIcon={<ThumbUpAlt />}
                        onClick={async () => {
                            await dispatch(
                                unlikeResource({
                                    resource_id: id,
                                    user_id: currentUserID,
                                }),
                            );
                            await dispatch(resetResourceLike());
                        }}
                    >
                        {like_count}
                    </Button>
                ) : (
                    <Button
                        variant="text"
                        startIcon={<ThumbUpOffAlt />}
                        onClick={async () => {
                            await dispatch(
                                likeResource({
                                    resource_id: id,
                                    user_id: currentUserID,
                                }),
                            );
                            await dispatch(resetResourceLike());
                        }}
                    >
                        {like_count}
                    </Button>
                )}
                <Button
                    variant="text"
                    startIcon={<ChatBubble />}
                    onClick={() => history.push(`/resource/view/${id}?show_comments=true`)}
                >
                    {comment_count}
                </Button>
            </>
        );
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
                    chapters: values.chapters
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

            request = await axios.post(
                '/api/uploadfile',
                formData,
                await checkTokenExpire(),
            );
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
        <Stack
            direction="row"
            justifyContent="flex-start"
            alignItems="flex-start"
            spacing={2}
            sx={{ height: '100%', padding: '0.5em 0.8em' }}
        >
            <div className="TableContainer">
                <Tabs value={searchParam.type} onChange={handleTypeChange}>
                    {TABLABEL.map(label => {
                        return <Tab label={label.label} value={label.key} key={label.key} />;
                    })}
                </Tabs>
                <div className="TableToolBar">
                    <SearchBox
                        onKeyPress={handleSearch}
                        onCancel={handleCancelSearch}
                        searchType="content"
                        keyword={searchKeyword}
                        onChangeKeyword={handleKeywordChange}
                    />
                    <div className="ToolBarRight">
                        <ViewMode viewMode={viewMode} onClick={handleViewModeClick} />
                        <IconButton onClick={handleModalVisibility}>
                            <Add />
                        </IconButton>
                    </div>
                </div>
                {resources &&
                    (viewMode === 'listView' ? (
                        <Table
                            data={resources}
                            columnList={COLUMNS}
                            actions={
                                <MenuIcon
                                    fetchData={() => fetchResources(searchParam, pageParam)}
                                />
                            }
                            onRowClick={handleResourceItemClick}
                            onDoubleClick={handleDoubleClick}
                            selectedRow={selectedRow}
                            page={pageParam}
                            onPageChange={handleChangePage}
                            onChangeSort={handleChangeSort}
                        />
                    ) : (
                        <CardView
                            cardData={resources}
                            actions={renderCardActions}
                            onClick={handleResourceItemClick}
                            selectedCard={selectedRow}
                            onPageChange={handleChangePage}
                            page={pageParam}
                        />
                    ))}
            </div>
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
        </Stack>
    );
};

export default ResourceList;
