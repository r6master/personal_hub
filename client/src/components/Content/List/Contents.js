import * as React from 'react';
import '../Style/Contents.css';
// import Refresh from '../../Common/Icon/Refresh';
import BundleContentUpdateModal from './BundleContentUpdateModal';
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

    // 업로드 완료되었는데 progress 가 100%가 아니라면 나머지 채우기
    const uploadComplete = async (uploadValue) => {
        let value = uploadValue;
        return new Promise((resolve) => {
            const intervalID = setInterval(() => {
                setNotificationStatus({
                    success: undefined,
                    open: true,
                    text: 'Uploading',
                    progress: value + 1,
                });
                value = value + 1;
                if (value === 100) {
                    clearInterval(intervalID);
                    resolve(value);
                }
            }, 50);
        })
    }

    const onUploadContent = async values => {
        try {
            //토큰 만료 검사 및 request 헤더 구성
            let requestHeader = await checkTokenExpire();

            let uploadValue, timer;

            // 업로드 프로그래스 구성
            if(requestHeader) {
                let timestamp = null;

                requestHeader.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = Number((progressEvent.loaded / (timeElapsed / 1000)).toFixed(2));
                    setEstimatedTime(
                        ((progressEvent.total - progressEvent.loaded) / uploadSpeed).toFixed(),
                    );
                    let processValue = Math.round((progressEvent.loaded / progressEvent.total) * 100);
                    setNotificationStatus({
                        success: undefined,
                        open: true,
                        text: 'Processing',
                        progress: processValue,
                    });

                    // api 서버로 formData 전송 완료한 이후 storage 에 업로드하는 동안 progress bar 표시
                    progressEvent.currentTarget.onloadend = (e) => {
                        // 파일 사이즈가 100MB 이하인 경우엔 바로 99% 출력
                        if (progressEvent.total <= 1024 * 1024 * 100) {
                            uploadValue = 99;
                            setNotificationStatus({
                                success: undefined,
                                open: true,
                                text: 'Uploading',
                                progress: 99,
                            });
                        } else {
                            uploadValue = 1;
                            // 시간 간격 = 파일 사이즈 / 업로드 스피드(api 서버에 formData 전송하는 스피드라서 오차 존재 - uploadComplete 함수로 보정)
                            let range = Number((progressEvent.total / uploadSpeed).toFixed(2));
                            let interval = Math.ceil(range);
                            // 100% 를 interval 로 나누면 총 몇 구간 나오는지 알 수 있음
                            let count = range > 0 ? Math.round(100 / interval) : 0;
                            // 필요 시간 간격 = 총 구간 수 / 시간 간격 (default : 200 ms) 
                            let time = range > 1 ? (Math.ceil(count / interval)) * 1000 : 200;
                            // processing -> uploading 창 출력 변경
                            setNotificationStatus({
                                success: undefined,
                                open: true,
                                text: 'Uploading',
                                progress: 0,
                            });
                            // 기본적으론 위에서 구한 속도(time) 간격으로 반복하지만, 간격이 최대 3초를 넘어가지 않도록 함.
                            timer = setInterval(() => {
                                if (uploadValue < 99) {
                                    uploadValue = uploadValue + 1;
                                    setNotificationStatus({
                                        success: undefined,
                                        open: true,
                                        text: 'Uploading',
                                        progress: uploadValue,
                                    });
                                }
                            }, Math.min(time, interval * 1000, 3000));
                        }
                    }
                };
            }

            // 폼데이터 구성
            let formData = new FormData();

            //파일 파트
            formData.append('file', values.blob);
            formData.append('thumbnail_file', values.thumbnail_file);

            //필드 파트
            formData.append('title', values.title);
            formData.append('description', values.description);
            formData.append('size', values.size);
            formData.append('type', values.type);
            formData.append('chapters', values.chapters);
            formData.append('privacy_level', values.privacy_level);
            formData.append('groups', values.groups);
            
            //업로드 요청
            const result = await axios.post('/api/resource', formData, requestHeader);
            const {is_success, message} = result.data;
            // 업로드 완료되었으므로 interval 삭제
            if (timer) {
                clearInterval(timer);
            }

            if (is_success) {
                // storage 업로드 progress 값을 api 서버로의 전송 속도 기준으로 계산하여 발생한 오차 보정 함수
                await uploadComplete(uploadValue).then(value => {
                    if (value === 100) {
                        setNotificationStatus({
                            ...notificationStatus,
                            open: true,
                            success: true,
                            text: 'Uploaded!',
                            progress: 100,
                        });
                    }
                });
                //페이지 리로드
                if (contents.page.currentPage === 0) onSearchContents();
                else dispatch(setContentsPage(0));
            } else {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    success: false,
                    text: message,
                });
            }
            
            //기타 처리
            setIsContentUploadModal(!isContentUploadModal);
            setIsDetailDrawerOpen(false);

            dispatch(resetContent());
            setIsUploadDisabled(false);
            setSelectedRow('');
        } catch (error) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${error.message}`,
            });
        }
    };

    const onUpdateContent = async values => {
        try {
            let formData = new FormData();

            //파일 파트
            formData.append('thumbnail_file', values.thumbnail_file);

            //필드 파트
            formData.append('id', values.id);
            formData.append('type', values.type);
            formData.append('title', values.title);
            formData.append('description', values.description);
            formData.append('chapters', values.chapters);
            formData.append('privacy_level', values.privacy_level);
            formData.append('is_edit_thumbnail', values.is_edit_thumbnail);
            formData.append('is_edit_chapters', values.is_edit_chapters);
            formData.append('groups', values.groups);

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
                attributes = result.attributes;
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
                <BundleContentUpdateModal
                    isOpen={isCreateBundleModal}
                    onClose={() => {setIsCreateBundleModal(!isCreateBundleModal); setIsUploadDisabled(false);}}
                    privacyLevelItemList={privacyLevel}
                    onConfirm={(values) => {onUploadBundle(values); setIsUploadDisabled(true)}}
                />
                {contentUpdateStatus.isBundleOpen ? (
                        <BundleContentUpdateModal
                            isOpen={contentUpdateStatus.isBundleOpen}
                            onClose={() => {setContentUpdateStatus({...contentUpdateStatus, isBundleOpen: false}); setIsUploadDisabled(false);}}
                            privacyLevelItemList={privacyLevel}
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
