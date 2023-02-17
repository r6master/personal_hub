import * as React from 'react';
import '../Style/Contents.css';
// import Refresh from '../../Common/Icon/Refresh';
import Dropdown from '../../Common/Icon/Dropdown';
import Plus from '../../Common/Icon/Plus';
import CreateBundleContentModal from './CreateBundleContetnModal';
import ContentTable from './ContentTable';
import ContentDetailDrawer from './ContentDetailDrawer';
import Notification from '../../Common/ETC/Notification';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContents, resetContents, resetContent, setContentData, setContentsPage, setUsers, } from '../../../actions';
import SearchBox from '../../Common/ETC/SearchBox';
import * as commonTypes from '../type';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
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

    const [isCreateBundleModal, setIsCreateBundleModal] = React.useState(false);
    const [isUploadOption, setIsUploadOption] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [searchParam, setSearchParam] = React.useState(initParam.searchParam);
    const [keyword, setKeyword] = React.useState('');
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const [isContentUploadModal, setIsContentUploadModal] = React.useState(false);
    const [estimatedTime, setEstimatedTime] = React.useState(0);
    const [isUploading, setIsUploading] = React.useState(false);
    const [progress, setProgress] = React.useState(0);
    const [selectedRow, setSelectedRow] = React.useState('');
    const [isDetailDrawerOpen, setIsDetailDrawerOpen] = React.useState(false);

    React.useEffect(async () => {
        onSearchContents();

        return () => {
            dispatch(resetContents());
            if (abortControllerRef.current) {
                abortControllerRef.current.cancel();
            }
        };
    }, []);

    React.useEffect(() => {
        onSearchContents();
    }, [searchParam, contents.page.currentPage]);

    React.useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            tempObject.push({ type: element.id, name: element.level.toLowerCase() });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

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
    };

    // const handleRefresh = () => {
    //     setIsRefreshing(true);
    //     setIsRefreshing(false);
    // };

    const handleNotificationOpen = (message, type) => {
        setNotification({
            open: true,
            message: message,
            type: type,
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const onUploadContent = async values => {
        try {
            let request;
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
                console.log(request.data);
                setNotification({
                    open: true,
                    message: 'Resource could not be added',
                    type: 'error',
                });
                return;
            }

            setIsUploading(true);

            let formData = new FormData();
            formData.append('file', values.blob);
            formData.append('thumbnailFile', values.thumbnail_file);
            formData.append('id', result);
            formData.append('type', values.type);

            if (axiosConfig) {
                let timestamp = null;
                abortControllerRef.current = axios.CancelToken.source();

                axiosConfig.cancelToken = abortControllerRef.current.token;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    setEstimatedTime(
                        ((progressEvent.total - progressEvent.loaded) / uploadSpeed).toFixed(),
                    );
                    setProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
                };
            }

            request = await axios.post('/api/uploadfile', formData, axiosConfig);

            const upload_is_success = request.data.is_success;

            if (!upload_is_success) {
                console.log(request.data);
                setNotification({
                    open: true,
                    message: 'Resource could not be added',
                    type: 'error',
                });
                setIsUploading(false);
                return;
            } else {
                onSearchContents();
            }
            setIsUploading(false);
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
            dispatch(resetContent());
            setIsDetailDrawerOpen(false);
            // handleResourceItemClick(null, { id: result });
            setSelectedRow('');
            setNotification({
                open: true,
                message: 'Resource has been added',
                type: 'success',
            });

            setProgress(0);
            setIsContentUploadModal(!isContentUploadModal);
        } catch (e) {
            setNotification({
                open: true,
                message: e.message,
                type: 'error',
            });
            setIsUploading(false);
        }
    };

    const handleContentItemClick = async (data) => {
        if (selectedRow === data.id) return;
        dispatch(setContentData(data))
        fetchContentAccess(data.type, data.id);
        setSelectedRow(data.id);
        setIsDetailDrawerOpen(true);
    };

    const handleDetailClose = () => {
        setIsDetailDrawerOpen(false);
        setSelectedRow('');
        dispatch(resetContent());
    }

    return (
        <div className="ContentsPageLayout">
            <div className="ContentsMainLayout">
                <div className="TitleBar">
                    <label className="LargeTitle Title">Content</label>
                    <div className="ButtonContainer">
                        {/* <button onClick={handleRefresh} className="RefreshButton">
                        <Refresh color={isRefreshing ? '#3E7BFA' : '#B8BEC5'} />
                    </button> */}
                        <div className="UploadFrame">
                            <div className="ButtonContainer">
                                <button
                                    className="Headline Upload"
                                    onClick={() => {
                                        setIsContentUploadModal(!isContentUploadModal);
                                    }}
                                >
                                    <Plus size={24} color="#F3F4F5" />
                                    Upload
                                </button>
                                <button
                                    className={
                                        isUploadOption
                                            ? 'UploadDropdown UploadDropdownON'
                                            : 'UploadDropdown UploadDropdownOFF'
                                    }
                                    onClick={() => setIsUploadOption(!isUploadOption)}
                                >
                                    <div className={isUploadOption ? 'DropDownOn' : 'DropDownOff'}>
                                        <Dropdown size={16} color={'#FFFFFF'} />
                                    </div>
                                </button>
                            </div>

                            {isUploadOption && (
                                <div className="DropDownOption">
                                    <div
                                        className="Body2 Item"
                                        onClick={() => {
                                            setIsUploadOption(!isUploadOption);
                                            setIsContentUploadModal(!isContentUploadModal);
                                        }}
                                    >
                                        File Upload
                                    </div>
                                    <div
                                        className="Body2 Item"
                                        onClick={() => {
                                            setIsCreateBundleModal(!isCreateBundleModal);
                                            setIsUploadOption(!isUploadOption);
                                        }}
                                    >
                                        Contents Bundle
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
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
                />
                {isContentUploadModal ? (
                    <ContentUploadModal
                        isOpen={isContentUploadModal}
                        isUploading={isUploading}
                        onClose={() => setIsContentUploadModal(false)}
                        onUploadContent={onUploadContent}
                        onNotificationOpen={handleNotificationOpen}
                    />
                ) : null}
                <CreateBundleContentModal
                    isOpen={isCreateBundleModal}
                    onClose={() => setIsCreateBundleModal(!isCreateBundleModal)}
                    onNotificationOpen={handleNotificationOpen}
                    onSearchContents={onSearchContents}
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
                    onClose={handleDetailClose} />
            )
                : null
            }
        </div>
    );
};

export default Contents;
