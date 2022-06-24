import React, { useState, useEffect, useRef } from 'react';
import './style/Resource.css';
import { Stack } from '@mui/material';
import styles from './style/Resource.module.css';
import { Tabs, Tab, IconButton, Button } from '@mui/material';
import {
    fetchResourceData,
    fetchResourceList,
    likeResource,
    resetResourceData,
    resetResourceLike,
    setUsers,
    unlikeResource,
} from '../../actions';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import ViewMode from '../Common/Button/ViewMode';
import CardView from '../Common/Card/CardView';
import AddResourceModal from '../Modals/AddResourceModal';
import AddResourceModalTemp from './AddResourceModal';
import { Add, ChatBubble, Download, ThumbUpAlt, ThumbUpOffAlt } from '@mui/icons-material';
import Notification from '../Common/ETC/Notification';
import { getBase64Async } from '../../utils/getBase64Async';
import { authorizeRequest } from '../../utils/token';
import DetailCardContainer from '../Common/Card/DetailCardContainer';
import ResourceDetailContent from './ResourceDetailContent';
import MenuIcon from './MenuIcon';
import axios from 'axios';

const ResourceList = () => {
    const dispatch = useDispatch();
    const history = useHistory();

    // const current_user = useSelector(state => state.current_user);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);
    const groupPrivacyLevel = useSelector(state => state.privacy_level.group);
    const resource_group = useSelector(state => state.resource_group);

    const resourceID = useSelector(state => state.resource.data.id);
    const isResourcesDeleted = useSelector(state => state.resources.is_deleted);
    const isResourcesUpdated = useSelector(state => state.resources.is_updated);

    // Table related states
    const [type, setType] = useState('model');
    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [viewMode, setViewMode] = useState('listView');
    const [searchKeyword, setSearchKeyword] = useState('');

    // Add modal related states
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [attach, setAttach] = useState([]);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const formRef = useRef();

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

    useEffect(() => {
        handleTableDataFetch();
    }, [type]);

    useEffect(() => {
        if (isResourcesDeleted) {
            handleTableDataFetch();
        }
    }, [isResourcesDeleted]);

    useEffect(() => {
        if (isResourcesUpdated) {
            handleTableDataFetch();
        }
    }, [isResourcesUpdated]);

    useEffect(() => {
        if (page !== 0) {
            handleTableDataFetch();
        }
    }, [page]);

    const fetchContentAccess = async (contentType, contentID) => {
        const request = await axios.get(
            `/api/contents_additional_access?type=${contentType}&content_id=${contentID}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setUsers(result.users));
        }
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleTypeChange = (event, newValue) => {
        setType(newValue);
        setPage(0);
        setSearchKeyword('');
        setData(null);
        dispatch(resetResourceData());
    };

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleSearch = async keyword => {
        setPage(0);
        setSearchKeyword(keyword);
        handleTableDataFetch({ keyword });
    };

    const handleKeywordChange = keyword => {
        setSearchKeyword(keyword);
    };

    const handleCancelSearch = async () => {
        handleTableDataFetch();
    };

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    const handleCardClick = async (_e, dataId) => {
        if (selectedRow === dataId) return;
        await dispatch(fetchResourceData(dataId));
        setSelectedRow(dataId);
    };

    const handleRowsPerPageChange = async event => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
        await handleTableDataFetch({ keyword: searchKeyword });
    };

    const handleRowClick = async (e, data) => {
        if (selectedRow === data.id) return;
        await dispatch(fetchResourceData(data.id));
        fetchContentAccess(data.type, data.id);
        setSelectedRow(data.id);
    };

    const handleDoubleClick = (id, type) => {
        history.push(`/resource/view/id=${id}&type=${type}`);
    };

    const handleTableDataFetch = async ({ keyword = null } = {}) => {
        const request = await dispatch(
            fetchResourceList({
                type,
                keyword,
                page: 0,
                limit: null,
            }),
        );

        setData({
            data: request.resources,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };

    // Modal Related Functions //
    const handleAttachChange = attach => {
        setAttach(attach);
    };
    const handleAttachReset = attach => {
        setAttach([]);
    };

    const handleThumbnailChange = file => {
        const { originFileObj } = file[0];
        setThumbnailFile(originFileObj);
    };

    const handleThumbnailReset = () => {
        setThumbnailFile(null);
    };

    const handleModalVisibility = () => {
        setIsAddModalVisible(!isAddModalVisible);
    };

    const handleFormSubmit = thumbnail => {
        const { form } = formRef.current.props;

        form.validateFields(async (err, value) => {
            if (!err) {
                setIsSubmitting(true);
                if (attach.length === 0) {
                    setIsSubmitting(false);
                    setNotification({
                        open: true,
                        message: 'At least one file must be selected',
                        type: 'warning',
                    });
                }

                // const { id, company_id } = current_user.data;
                const { title, description } = value;
                // const { name, originFileObj, size } = attach[0];
                const name = attach[0]?.name;
                const originFileObj = attach[0]?.originFileObj;
                const size = attach[0]?.size;
                // const { group: groupPrivacyLevel } = privacy_level;

                const formData = {
                    company_id: currentUserCompanyID,
                    description,
                    name,
                    privacy_level: value.privacy_level,
                    size,
                    thumbnail_file: thumbnail,
                    title,
                    blob: await getBase64Async(originFileObj),
                    type,
                    updator_id: currentUserID,
                };

                let request;

                if (value.privacy_level === groupPrivacyLevel && resource_group.data.length === 0) {
                    setIsSubmitting(false);
                    setNotification({
                        open: true,
                        message: 'You must select at least one group for this resource',
                        type: 'warning',
                    });
                    return;
                }

                request = await axios.post('/api/resource', formData, authorizeRequest());
                const { is_success } = request.data;
                if (!is_success) {
                    setNotification({
                        open: true,
                        message: 'Resource could not be added',
                        type: 'error',
                    });
                    handleModalVisibility();
                    return;
                }

                if (value.privacy_level === groupPrivacyLevel) {
                    await axios.post(
                        '/api/resource_group_info',
                        {
                            resource_id: request.data.id,
                            groups: resource_group.data,
                        },
                        authorizeRequest(),
                    );
                }

                resetResourceData();
                setSelectedRow('');
                handleModalVisibility();
                setNotification({
                    open: true,
                    message: 'Resource has been added',
                    type: 'success',
                });

                setAttach([]);
                setIsSubmitting(false);
                handleTableDataFetch();
            }
        });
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
                            handleTableDataFetch();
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
                            handleTableDataFetch();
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

    return (
        <Stack
            direction="row"
            justifyContent="flex-start"
            alignItems="flex-start"
            spacing={2}
            sx={{ height: '100%' }}
        >
            <div className="TableContainer">
                <Tabs value={type} onChange={handleTypeChange}>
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
                {/* <ResourceTable height="69vh" /> */}
                {data &&
                    (viewMode === 'listView' ? (
                        <Table
                            tableData={data}
                            columnList={COLUMNS}
                            // actions={true}
                            actions={<MenuIcon fetchData={handleTableDataFetch} />}
                            onPageChange={handlePageChange}
                            onRowsPerPageChange={handleRowsPerPageChange}
                            onRowClick={handleRowClick}
                            onDoubleClick={handleDoubleClick}
                            selectedRow={selectedRow}
                            page={page}
                            rowsPerPage={rowsPerPage}
                        />
                    ) : (
                        <CardView
                            cardData={data}
                            actions={renderCardActions}
                            onClick={handleCardClick}
                            selectedCard={selectedRow}
                            page={page}
                            onPageChange={handlePageChange}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleRowsPerPageChange}
                        />
                    ))}
            </div>
            <div className={styles.DetailCardHeight}>
                <DetailCardContainer title={'Detail'} isContent={resourceID ? true : false}>
                    <ResourceDetailContent />
                </DetailCardContainer>
            </div>
            {isAddModalVisible && (
                <AddResourceModal
                    attach={attach}
                    isSubmitting={isSubmitting}
                    isVisible={isAddModalVisible}
                    onAttachChange={handleAttachChange}
                    onAttachReset={handleAttachReset}
                    onFormSubmit={handleFormSubmit}
                    onResourceModalOpen={handleModalVisibility}
                    onResourceModalClose={handleModalVisibility}
                    onThumbnailChange={handleThumbnailChange}
                    onThumbnailReset={handleThumbnailReset}
                    resourceType={type}
                    wrappedComponentRef={formRef}
                />
            )}
            <AddResourceModalTemp
                isOpen={false}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </Stack>
    );
};

export default ResourceList;
