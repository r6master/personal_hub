import * as React from 'react';
import '../Style/Contents.css';
// import Refresh from '../../Common/Icon/Refresh';
import Dropdown from '../../Common/Icon/Dropdown';
import Plus from '../../Common/Icon/Plus';
import CreateBundleContentModal from './CreateBundleContentModal';
import ContentTable from './ContentTable';
import ContentDetailDrawer from './ContentDetailDrawer';
import Notification from '../../Common/ETC/Notification';
import InfoNotification from '../../Common/ETC/InfoNotification';
import { useDispatch, useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import { fetchContents, resetContents, resetContent, setContentData, setContentsPage, resetContentsPage, setUsers, fetchGroupData } from '../../../actions';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import * as commonTypes from '../type';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import OptionDropDown from '../../Common/ETC/OptionDropDown';
import ContentUploadModal from './ContentUploadModal';
import { checkTokenExpire } from '../../../utils/auth';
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
    const dispatch = useDispatch();
    // const [isRefreshing, setIsRefreshing] = React.useState(false);
    const abortControllerRef = React.useRef();

    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const resource_group = useSelector(state => state.resource_group);
    const contents = useSelector(state => state.contents);
    const groupPrivacyLevel = useSelector(state =>
        state.privacy_level.privacy_level.find(item => item.level === 'GROUP'),
    );
    const current_user = useSelector(state => state.current_user);
    const [isCreateBundleModal, setIsCreateBundleModal] = React.useState(false);
    const [isUploadOption, setIsUploadOption] = React.useState(false);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [searchParam, setSearchParam] = React.useState(initParam.searchParam);
    const [keyword, setKeyword] = React.useState('');
    const [privacyLevel, setPrivacyLevel] = React.useState([]);
    const [isContentUploadModal, setIsContentUploadModal] = React.useState(false);
    const [estimatedTime, setEstimatedTime] = React.useState(0);
    const [selectedRow, setSelectedRow] = React.useState('');
    const [isDetailDrawerOpen, setIsDetailDrawerOpen] = React.useState(false);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0
    })
    const controller = new AbortController();

    React.useEffect(() => {
        onSearchContents();
        return () => {
            dispatch(resetContents());
            dispatch(resetContentsPage());
            if (abortControllerRef.current) {
                abortControllerRef.current.cancel();
            }
        };
    }, []);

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
            tempObject.push({ type: element.id, name: element.level.toLowerCase(), description: element.description });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const getPrivacyLevelUUID = (level) => {
        return privacyLevel.find((el) => el.name === level).type
    }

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

    // const handleRefresh = () => {
    //     setIsRefreshing(true);
    //     setIsRefreshing(false);
    // };

    const handleNotificationOpen = (values) => {
        setNotification({
            open: true,
            message: values.message,
            type: values.type,
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleNotificationStatusClose = (value) => {
        setNotificationStatus(value)
    }

    const handleNotificationStatusCancel = () => {
        console.log('cancel')
        setNotificationStatus({ ...notificationStatus, open: false })
        controller.abort();
    }

    const onUploadBundle = async (values) => {
        console.log(values)
        const request = await axios.post('/api/bundle_resource', { ...values, sub_resource: values.sub_contents, privacy_level: values.privacy_level.type }, await checkTokenExpire(),);
        const { is_success } = request.data;
        setIsCreateBundleModal(!isCreateBundleModal)
        if (is_success) {
            setNotificationStatus({
                success: true, open: true, text: 'Uploaded!',
            })
            dispatch(resetContentsPage());
        } else {
            setNotificationStatus({ open: true, success: false, text: 'Upload failed' });
        }
    }

    const onUploadContent = async values => {
        try {
            let axiosConfig = await checkTokenExpire();
            if (values.privacy_level === groupPrivacyLevel && resource_group.data.length === 0) {
                setNotification({
                    open: true,
                    message: 'You must select at least one group for this resource',
                    type: 'warning',
                });
                return;
            }
            // axiosConfig.signal = abortControllerRef.current.signal;
            // axiosConfig.signal = signal;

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
                console.log(DBrequest.data);
                setNotification({
                    open: true,
                    message: 'Resource could not be added',
                    type: 'error',
                });
                return;
            }
            setIsContentUploadModal(!isContentUploadModal);
            setIsDetailDrawerOpen(false);
            setNotificationStatus({ ...notificationStatus, open: true, text: 'Uploading' });

            let formData = new FormData();
            formData.append('file', values.blob);
            formData.append('thumbnailFile', values.thumbnail_file);
            formData.append('id', result);
            formData.append('type', values.type);

            if (axiosConfig) {
                let timestamp = null;
                // abortControllerRef.current = axios.CancelToken.source();

                // axiosConfig.cancelToken = abortControllerRef.current.token;
                axiosConfig.signal = controller.signal;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    setEstimatedTime(
                        ((progressEvent.total - progressEvent.loaded) / uploadSpeed).toFixed(),
                    );
                    let value = Math.round((progressEvent.loaded * 100) / progressEvent.total)
                    setNotificationStatus({
                        success: undefined, open: true, text: 'Uploading', progress: value
                    })
                };
            }

            const FileRequest = await axios.post('/api/uploadfile', formData, axiosConfig);

            const upload_is_success = FileRequest.data.is_success;
            setNotification({ ...notificationStatus, progress: 100 })

            if (!upload_is_success) {
                setNotificationStatus({ ...notificationStatus, open: true, success: false, failText: 'Upload failed', progress: 100 });
                return
            } else {
                setNotificationStatus({ ...notificationStatus, open: true, success: true, successText: 'Uploaded!', progress: 100 })
                dispatch(resetContentsPage());
            }
            if (values.privacy_level === groupPrivacyLevel) {
                await axios.post(
                    '/api/resource_group_info',
                    {
                        resource_id: FileRequest.data.id,
                        groups: resource_group.data,
                    },
                    await checkTokenExpire(),
                );
            }
            dispatch(resetContent());

            // handleResourceItemClick(null, { id: result });
            setSelectedRow('');
        } catch (e) {
            setNotificationStatus({ ...notificationStatus, open: true, success: false, failText: `${e.message}` })
        }
    };

    const handleContentItemClick = async (data) => {
        let id = '';
        if (typeof data === 'string') {
            id = data;
        } else if (selectedRow === data.id) return
        else {
            id = data.id;
        }
        let request = null;
        if (typeof data !== 'string' && data.type === 'bundle') {
            const { headers } = await checkTokenExpire();
            request = await axios.get('/api/bundle_resource',
                { params: { id: id }, headers }
            );
        } else {
            request = await axios.get(`/api/resource?id=${id}`, await checkTokenExpire());
        }
        let { is_success, result } = request.data;
        if (is_success) {
            if (result.type === '2e8277c6-74d7-443a-94ae-dabe6d0cf61d') {
                result.type = 'bundle'
            }
            dispatch(setContentData(result))
            fetchContentAccess(result.type, result.id);
            setSelectedRow(result.id);
            setIsDetailDrawerOpen(true);
        };
    };

    const handleDetailClose = () => {
        setIsDetailDrawerOpen(false);
        setSelectedRow('');
        dispatch(resetContent());
    }

    const handleContentUploadClick = (e) => {
        setIsUploadOption(!isUploadOption)
        setAnchorEl(e.currentTarget)
    }

    const handleContentUploadClose = () => {
        setIsUploadOption(false);
        setAnchorEl(null);
    }

    const renderUploadOptions = () => {
        let result = [];
        result.push({
            title: <div className="Body1">Upload Content</div>,
            onClick: () => { setIsContentUploadModal(true) }
        },
            {
                title: <div className="Body1">Create Bundle</div>,
                onClick: () => { setIsCreateBundleModal(true) }
            }
        );
        return result;
    }

    return (
        <div className="ContentsPageLayout">
            <div className={"ContentsMainLayout " + (isDetailDrawerOpen ? 'DetailDrawerOpen' : '')}>
                <div className="TitleBar">
                    <label className="LargeTitle Title">Content</label>
                    {/* <div className="ButtonContainer"> */}
                    <Button variant="contained" className="ContentUploadBtn" onClick={(e) => handleContentUploadClick(e)}>
                        <div className="UploadPlusBtn">
                            <ThickPlus color="#fff" size="16" />
                        </div>
                        <div className="ButtonText1 UploadText">
                            Upload
                        </div>
                    </Button>
                    <OptionDropDown isMoreOptions={isUploadOption} closeMoreOptions={handleContentUploadClose} anchorEl={anchorEl}
                        width={'172px'} margin="8px 0px 0px 0px" horizontalBoxPosition="right" childNodes={renderUploadOptions()}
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
                        />
                        <BaseSelectBox
                            title="Privacy level"
                            item={privacyLevel}
                            onChange={handleChangePrivacyLevelOption}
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
                />
                {isContentUploadModal ? (
                    <ContentUploadModal
                        isOpen={isContentUploadModal}
                        onClose={() => setIsContentUploadModal(false)}
                        onUploadContent={onUploadContent}
                        onNotificationOpen={handleNotificationOpen}
                        privacyLevelItemList={privacyLevel}
                    />
                ) : null}
                <CreateBundleContentModal
                    isOpen={isCreateBundleModal}
                    onClose={() => setIsCreateBundleModal(!isCreateBundleModal)}
                    onNotificationOpen={handleNotificationOpen}
                    privacyLevelItemList={privacyLevel}
                    onUploadBundle={onUploadBundle}
                />
                <Notification
                    visible={notification.open}
                    type={notification.type}
                    message={notification.message}
                    onClose={handleNotificationClose}
                />
            </div>
            {isDetailDrawerOpen && contents.content ? (
                <ContentDetailDrawer
                    isOpen={isDetailDrawerOpen}
                    onClose={handleDetailClose}
                    onItemClick={handleContentItemClick}
                    getPrivacyLevelUUID={getPrivacyLevelUUID}
                    privacyLevelItem={privacyLevel}
                    fetchContentAccess={fetchContentAccess}
                />
            )
                : null
            }
            <InfoNotification isOpen={notificationStatus.open} progressValue={notificationStatus.progress} text={notificationStatus.text}
                onOpen={handleNotificationStatusClose} buttonText={'Cancel'}
                isSuccess={notificationStatus.success} successText={notificationStatus.successText} failText={notificationStatus.failText}
                onCancel={handleNotificationStatusCancel}
            />
        </div>
    );
};

export default Contents;
