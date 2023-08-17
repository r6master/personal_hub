import * as React from 'react';
import '../Style/Contents.css';
// import Refresh from '../../Common/Icon/Refresh';
import CreateBundleContentModal from './CreateBundleContentModal';
import ContentTable from './ContentTable';
import ContentDetailDrawer from './ContentDetailDrawer';
import InfoNotification from '../../Common/ETC/InfoNotification';
import { useDispatch, useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import {
    fetchContents,
    resetContents,
    resetContent,
    setContentData,
    setContentsPage,
    setUsers,
    fetchGroupData,
    fetchCurrentUserData,
} from '../../../actions';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import * as commonTypes from '../type';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import OptionDropDown from '../../Common/ETC/OptionDropDown';
import ContentUpdateModal from './ContentUpdateModal';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import axios from 'axios';

const initParam = {
    searchParam: {
        type: null,
        keyword: null,
        creator_name: '',
        company_name: '',
        privacy_level: null,
        duration: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
    },
};

const Contents = props => {
    const { setIsRefresh, isRefresh } = props;
    const dispatch = useDispatch();
    // const [isRefreshing, setIsRefreshing] = React.useState(false);
    // const abortControllerRef = React.useRef();

    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const contents = useSelector(state => state.contents);
    const groupPrivacyLevel = useSelector(state =>
        state.privacy_level.privacy_level.find(item => item.level === 'GROUP'),
    );
    const current_user = useSelector(state => state.current_user);
    const [isCreateBundleModal, setIsCreateBundleModal] = React.useState(false);
    const [isUploadOption, setIsUploadOption] = React.useState(false);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [searchParam, setSearchParam] = React.useState(initParam.searchParam);
    const [keyword, setKeyword] = React.useState('');
    const [privacyLevel, setPrivacyLevel] = React.useState([]);
    const [isContentUploadModal, setIsContentUploadModal] = React.useState(false);
    const [contentUpdateStatus, setContentUpdateStatus] = React.useState({isOpen : false, isBundleOpen : false, contentID: null});
    const [estimatedTime, setEstimatedTime] = React.useState(0);
    const [selectedRow, setSelectedRow] = React.useState('');
    const [isUploadDisabled, setIsUploadDisabled] = React.useState(false);
    const [isDetailDrawerOpen, setIsDetailDrawerOpen] = React.useState(null);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });
    // const controller = new AbortController();

    React.useEffect(() => {
        return () => {
            dispatch(resetContents());
            dispatch(setContentsPage(0));
            // if (abortControllerRef.current) {
            //     abortControllerRef.current.cancel();
            // }
        };
    }, []);

    React.useEffect(() => {
        dispatch(
            fetchContents(
                initParam.searchParam.type,
                initParam.searchParam.keyword,
                initParam.searchParam.creator_name,
                initParam.searchParam.company_name,
                initParam.searchParam.privacy_level,
                initParam.searchParam.duration,
                initParam.searchParam.sort_key,
                initParam.searchParam.sort_order,
                0,
                contents.page.limit,
            ),
        );
        dispatch(setContentsPage(0));
        setIsRefresh(false);
        setKeyword('');
    }, [isRefresh]);

    React.useEffect(() => {
        const { company_id } = current_user.data;
        dispatch(fetchGroupData(company_id));
    }, [current_user.data, dispatch]);

    React.useEffect(() => {
        onSearchContents();
    }, [searchParam, contents.page.currentPage]);

    React.useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            tempObject.push({
                type: element.id,
                name: element.level.toLowerCase(),
                description: element.description,
            });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const getPrivacyLevelUUID = level => {
        return privacyLevel.find(el => el.name === level).type;
    };

    const onSearchContents = () => {
        dispatch(
            fetchContents(
                searchParam.type,
                searchParam.keyword,
                searchParam.creator_name,
                searchParam.company_name,
                searchParam.privacy_level,
                searchParam.duration,
                searchParam.sort_key,
                searchParam.sort_order,
                contents.page.currentPage,
                contents.page.limit,
            ),
        );
    };

    // 접근할 수 있는 유저 목록 갱신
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

    const handleChangeTypeOption = element => {
        dispatch(resetContents());
        setSearchParam({
            ...searchParam,
            type: element.type ? element.type : null,
        });
        dispatch(setContentsPage(0));
    };

    const handleChangePrivacyLevelOption = element => {
        dispatch(resetContents());
        setSearchParam({
            ...searchParam,
            privacy_level: element.name ? element.name : null,
        });
        dispatch(setContentsPage(0));
    };

    const handleSearch = value => {
        setSearchParam({
            ...searchParam,
            keyword: value,
        });
        dispatch(setContentsPage(0));
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleResetKeyword = () => {
        setKeyword('');
        handleSearch('');
    };

    const handleNotificationStatusClose = () => {
        setNotificationStatus({
            open: false,
            success: undefined,
            successText: '',
            failText: '',
            text: '',
            progress: 0,
        });
    };

    const onUploadBundle = async values => {
        try {
            if (values.privacy_level.type === groupPrivacyLevel.id && (!values.groups || values.groups?.length === 0)) {
                setNotificationStatus({
                    open: true,
                    success: false,
                    text: 'You must select at least one group for this resource',
                });
                return;
            }
            const request = await axios.post(
                '/api/bundle_resource',
                {
                    ...values,
                    sub_resource: values.sub_contents,
                    privacy_level: values.privacy_level.type,
                },
                await checkTokenExpire(),
            );
            const { is_success } = request.data;
            setIsCreateBundleModal(!isCreateBundleModal);
            if (is_success) {
                setNotificationStatus({
                    success: true,
                    open: true,
                    text: 'Uploaded!',
                });
                if (contents.page.currentPage === 0) onSearchContents();
                else dispatch(setContentsPage(0));
            } else {
                setNotificationStatus({ open: true, success: false, text: 'Upload failed' });
            }
            setIsUploadDisabled(false);
        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    };

    const onUpdateBundle = async values => {
        try {
            if (values.privacy_level.type === groupPrivacyLevel.id && (!values.groups || values.groups?.length === 0)) {
                setNotificationStatus({
                    open: true,
                    success: false,
                    text: 'You must select at least one group for this resource',
                });
                return;
            }

            const request = await axios.put(
                '/api/bundle_resource',
                {
                    ...values,
                    sub_resource: values.sub_contents,
                    privacy_level: values.privacy_level.type,
                },
                await checkTokenExpire(),
            );
            const { is_success, message } = request.data;
            if (is_success) {
                setNotificationStatus({
                    success: true,
                    open: true,
                    text: 'Updated!',
                });
                if (contents.page.currentPage === 0) onSearchContents();
                else dispatch(setContentsPage(0));

                dispatch(resetContent());
                setSelectedRow('');
            } else {
                setNotificationStatus({ open: true, success: false, text: 'Update failed' });
                if (process.env.REACT_APP_START_TYPE === 'development') {
                    console.log(message);
                }
            }
            setIsUploadDisabled(false);
            setContentUpdateStatus({...contentUpdateStatus, isBundleOpen: false});
            setIsDetailDrawerOpen(false);
        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    }

    const onUploadContent = async values => {
        let contentID;
        try {
            let axiosConfig = await checkTokenExpire();
            if (values.privacy_level === groupPrivacyLevel.id && (!values.groups || values.groups?.length === 0)) {
                setNotificationStatus({
                    open: true,
                    success: false,
                    text: 'You must select at least one group for this resource',
                });
                return;
            }
            const DBrequest = await axios.post(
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

            const { is_success, result } = DBrequest.data;
            if (!is_success) {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    text: 'Resource could not be added',
                    success: false,
                });
                setIsUploadDisabled(false);
                return;
            }
            setIsContentUploadModal(!isContentUploadModal);
            setIsDetailDrawerOpen(false);
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                text: 'Uploading',
                success: null,
            });

            contentID = result;
            let formData = new FormData();
            formData.append('file', values.blob);
            formData.append('thumbnailFile', values.thumbnail_file);
            formData.append('id', contentID);
            formData.append('type', values.type);

            if (axiosConfig) {
                let timestamp = null;
                // abortControllerRef.current = axios.CancelToken.source();

                // axiosConfig.cancelToken = abortControllerRef.current.token;
                // axiosConfig.signal = controller.signal;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    setEstimatedTime(
                        ((progressEvent.total - progressEvent.loaded) / uploadSpeed).toFixed(),
                    );
                    let value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setNotificationStatus({
                        success: undefined,
                        open: true,
                        text: 'Uploading',
                        progress: value,
                    });
                };
            }

            const FileRequest = await axios.post('/api/uploadfile', formData, axiosConfig);

            const upload_is_success = FileRequest.data.is_success;

            if (!upload_is_success) {
                //delete uploaded content meta
                await axios.delete('/api/resource',
                    {headers: { Authorization: `Bearer ${fetchToken()}` },
                        data: { id: contentID },
                    });

                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    success: true,
                    text: FileRequest.data.message,
                });
            } else {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    success: true,
                    successText: 'Uploaded!',
                    progress: 100,
                });
                if (contents.page.currentPage === 0) onSearchContents();
                else dispatch(setContentsPage(0));

                if (values.privacy_level === groupPrivacyLevel.id) {
                    await axios.post(
                        '/api/resource_group_info',
                        {
                            resource_id: result,
                            groups: values.groups,
                        },
                        await checkTokenExpire(),
                    );
                }
                
            }
            dispatch(resetContent());
            setIsUploadDisabled(false);
            setSelectedRow('');
        } catch (e) {
            //delete uploaded content meta
            if(contentID) {
                await axios.delete('/api/resource',
                {headers: { Authorization: `Bearer ${fetchToken()}` },
                    data: { id: contentID },
                });
            }
            

            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    };

    const onUpdateContent = async values => {
        try {
            if (values.privacy_level === groupPrivacyLevel.id && (!values.groups || values.groups?.length === 0)) {
                setNotificationStatus({
                    open: true,
                    success: false,
                    text: 'You must select at least one group for this resource',
                });
                return;
            }

            let formData = new FormData();
            formData.append('thumbnailFile', values.thumbnail_file);

            const data = {
                title: values.title,
                description: values.description,
                time_updated: new Date().toUTCString(),
                privacy_level: values.privacy_level,
                id: values.id,
                type: values.type,
                chapters: values.chapters,
                is_edit_thumbnail: values.is_edit_thumbnail, 
                is_edit_chapters: values.is_edit_chapters,
            }

            formData.append('data', JSON.stringify(data));
            formData.append('id', values.id);
            formData.append('type', values.type);

            const request = await axios.put('/api/resource', formData,
            await checkTokenExpire());

            const { is_success, result, message } = request.data;
            if (!is_success) {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    text: 'Resource could not be updated',
                    success: false,
                });
                if (process.env.REACT_APP_START_TYPE === 'development') {
                    console.log(message);
                }
                return;
            } else {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    text: 'Updated!',
                    success: true,
                });
                if (contents.page.currentPage === 0) onSearchContents();
                else dispatch(setContentsPage(0));

                if (values.privacy_level === groupPrivacyLevel.id) {
                    await axios.post(
                        '/api/resource_group_info',
                        {
                            resource_id: result,
                            groups: values.groups,
                        },
                        await checkTokenExpire(),
                    );
                }

                dispatch(resetContent());
                setSelectedRow('');
            }
            setIsUploadDisabled(false);
            setContentUpdateStatus({...contentUpdateStatus, isOpen: false});
            setIsDetailDrawerOpen(false);

        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    }

    // redux 의 bundle 컨텐츠에는 sub_resource 들이 없음
    const handleContentItemClick = async data => {
        if (selectedRow === data.id) return;
        let item;
        let attributes = null;
        if (data.type === 'bundle') {
            const { headers } = await checkTokenExpire();
            const request = await axios.get('/api/bundle_resource', { params: { id: data.id }, headers });
            let { is_success, result } = request.data;
            if (is_success) {
                item = result;
            }
        } else {
            const request = await axios.get(`/api/resource?id=${data.id}`, await checkTokenExpire());
            let { is_success, result } = request.data;
            if (is_success) {
                attributes = result.attributes;
            }
            item = contents.contents.filter(el => el.id === data.id)[0];
        }
        if (item) {
            dispatch(setContentData({...item, attributes}));
            fetchContentAccess(item.type, item.id);
            setSelectedRow(item.id);
            setIsDetailDrawerOpen(true);
        }
    };

    const handleDetailClose = () => {
        setIsDetailDrawerOpen(false);
        let x = document.getElementsByClassName('ContentDetail')[0];
        x.addEventListener(
            'animationend',
            e => {
                if (e.animationName === 'in-out') {
                    setSelectedRow('');
                    dispatch(resetContent());
                    x.style.display = 'none';
                }
            },
            false,
        );
    };

    const handleContentUploadClick = async (e) => {
        setAnchorEl(e.currentTarget);
        await dispatch(await fetchCurrentUserData());
        setIsUploadOption(!isUploadOption);
    };

    const handleContentUploadClose = () => {
        setIsUploadOption(false);
        setAnchorEl(null);
    };

    const renderUploadOptions = () => {
        let result = [];
        result.push(
            {
                title: <div className="Body1">Upload Content</div>,
                onClick: () => {
                    setIsContentUploadModal(true);
                },
            },
            {
                title: <div className="Body1">Create Bundle</div>,
                onClick: () => {
                    setIsCreateBundleModal(true);
                },
            },
        );
        return result;
    };

    return (
        <div className="ContentsPageLayout">
            <div
                className={
                    'ContentsMainLayout ' +
                    (isDetailDrawerOpen ? 'DetailDrawerOpen' : 'DetailDrawerClose')
                }
            >
                <div className="TitleBar">
                    <label className="LargeTitle Title">Content</label>
                    {/* <div className="ButtonContainer"> */}
                    <Button
                        variant="contained"
                        className="ContentUploadBtn"
                        onClick={e => handleContentUploadClick(e)}
                        disabled={isUploadDisabled}
                    >
                        <div className="UploadPlusBtn">
                            <ThickPlus color="#fff" size="16" />
                        </div>
                        <div className="ButtonText1 UploadText">Upload</div>
                    </Button>
                    <OptionDropDown
                        isMoreOptions={isUploadOption}
                        closeMoreOptions={handleContentUploadClose}
                        anchorEl={anchorEl}
                        width={'172px'}
                        margin="8px 0px 0px 0px"
                        horizontalBoxPosition="right"
                        childNodes={renderUploadOptions()}
                    />
                    {/* <button onClick={handleRefresh} className="RefreshButton">
                        <Refresh color={isRefreshing ? '#3E7BFA' : '#B8BEC5'} />
                    </button> */}
                    {/* </div> */}
                </div>
                <div className="ContentSearchBar">
                    <div className="RightItem">
                        <BaseSelectBox
                            title="Type"
                            item={commonTypes.CONTENT_TYPE}
                            onChange={handleChangeTypeOption}
                            isRefresh={isRefresh}
                        />
                        <BaseSelectBox
                            title="Privacy level"
                            item={privacyLevel}
                            onChange={handleChangePrivacyLevelOption}
                            isRefresh={isRefresh}
                        />
                    </div>
                    <SearchBox
                        width="20.75rem"
                        height="3rem"
                        searchType="Search Content"
                        onKeyPress={handleSearch}
                        keyword={keyword}
                        onChangeKeyword={handleChangeKeyword}
                        onResetKeyword={handleResetKeyword}
                    />
                </div>
                <ContentTable
                    onRowClick={handleContentItemClick}
                    selectedRow={selectedRow}
                    onSearchContents={onSearchContents}
                    getPrivacyLevelUUID={getPrivacyLevelUUID}
                    isDetailDrawerOpen={isDetailDrawerOpen}
                    setContentUpdateStatus={setContentUpdateStatus}
                />
                {isContentUploadModal ? (
                    <ContentUpdateModal
                        isOpen={isContentUploadModal}
                        onClose={() => {setIsContentUploadModal(false); setIsUploadDisabled(false);}}
                        onConfirm={(values) => {onUploadContent(values); setIsUploadDisabled(true)}}
                        privacyLevelItemList={privacyLevel}
                        setNotificationStatus={setNotificationStatus}
                        title="Upload Content"
                        confirmButtonText="Upload"
                    />
                ) : null}
                {contentUpdateStatus.isOpen ? (
                    <ContentUpdateModal 
                        isOpen={contentUpdateStatus.isOpen}
                        onClose={() => {setContentUpdateStatus({...contentUpdateStatus, isOpen: false}); setIsUploadDisabled(false);}}
                        onConfirm={(values) => {onUpdateContent(values); setIsUploadDisabled(true)}}
                        privacyLevelItemList={privacyLevel}
                        setNotificationStatus={setNotificationStatus}
                        title="Update Content"
                        confirmButtonText="Update"
                        updateID={contentUpdateStatus.contentID}
                    />
                ) : null}
                <CreateBundleContentModal
                    isOpen={isCreateBundleModal}
                    onClose={() => {setIsCreateBundleModal(!isCreateBundleModal); setIsUploadDisabled(false);}}
                    privacyLevelItemList={privacyLevel}
                    onConfirm={(values) => {onUploadBundle(values); setIsUploadDisabled(true)}}
                />
                {contentUpdateStatus.isBundleOpen ? (
                        <CreateBundleContentModal
                            isOpen={contentUpdateStatus.isBundleOpen}
                            onClose={() => {setContentUpdateStatus({...contentUpdateStatus, isBundleOpen: false}); setIsUploadDisabled(false);}}
                            privacyLevelItemList={privacyLevel.filter((item)=> {
                                return item.name !== "group"
                            })}
                            onConfirm={(values) => {onUpdateBundle(values); setIsUploadDisabled(true)}}
                            updateID={contentUpdateStatus.contentID}
                    />
                ) : null}
            </div>
            {contents.content && isDetailDrawerOpen !== null ? (
                <div
                    className={
                        'ContentDetail ' +
                        (isDetailDrawerOpen === true ? 'DetailShow' : 'DetailHide')
                    }
                >
                    <ContentDetailDrawer
                        isOpen={isDetailDrawerOpen}
                        onClose={handleDetailClose}
                        onSearchContents={onSearchContents}
                        getPrivacyLevelUUID={getPrivacyLevelUUID}
                        privacyLevelItem={privacyLevel}
                        fetchContentAccess={fetchContentAccess}
                        setNotificationStatus={setNotificationStatus}
                    />
                </div>
            ) : null}
            <InfoNotification
                isOpen={notificationStatus.open}
                progressValue={notificationStatus.progress}
                text={notificationStatus.text}
                onOpen={handleNotificationStatusClose}
                buttonText={'Cancel'}
                isSuccess={notificationStatus.success}
                successText={notificationStatus.successText}
                failText={notificationStatus.failText}
            />
        </div>
    );
};

export default Contents;
