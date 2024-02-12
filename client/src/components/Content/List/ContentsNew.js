import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import ContentListTable from './ContentListTable';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import '../Style/Contents.css';
import '../../../zinnoSPACE.css';
import { createDummyContent } from '../ContentCommon/ContentHelper';
import { calculateAvailableTableRowCount } from '../../../utils/domElement'
import { createPrivacyLevelItem, createDateItem, convertDateDurationToUTC } from '../../../utils/filter'
import { getContents } from '../../../actions/db';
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
import * as contentType from '../typeNew';
import OptionDropDown from '../../Common/ETC/OptionDropDown';
import ContentDetail from '../ContentCommon/ContentDetail';
import ContentUpdateModal from './ContentUpdateModal';
import BundleContentUpdateModal from './BundleContentUpdateModal';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import axios from 'axios';
import ContentDetailDrawer from './ContentDetailDrawer';
import InfoNotification from '../../Common/ETC/InfoNotification';

const Contents = () => {
    const dispatch = useDispatch();
    const currentUser = useSelector(state => state.current_user.data);
    const entirePrivacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const { display } = useDisplay();
    const [content, setContent] = useState(null);
    const [pageTitle, setPageTitle] = useState('Content');
    const [addAnchorEl, setAddAnchorEl] = React.useState(null);
    const [isRefresh, setIsRefresh] = useState(false);
    const [isOpenUploadOption, setIsOpenUploadOption] = useState(false);
    const [isOpenDetail, setIsOpenDetail] = useState(false);
    const [isOpenBundleDetail, setIsOpenBundleDetail] = useState(false);
    const [privacyLevel, setPrivacyLevel] = React.useState([]);
    const [date, setDate] = React.useState([]);
    const [searchParam, setSearchParam] = useState({
        type: null,
        keyword: '',
        creator_name: null,
        company_name: null,
        privacy_level: null,
        duration: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
        limit: null,       //limit는 조회와 출력을 위해 모두 필요함
    });
    const [searchResult, setSearchResult] = useState({
        contents: [],
        totalCount: 0,
        totalPage: 0,
        page: 0,
        limit: null,       //limit는 조회와 출력을 위해 모두 필요함
    });

    //FIXME : 추후 리팩터링 필요
    const [contentUpdateStatus, setContentUpdateStatus] = React.useState({isOpen : false, isBundleOpen : false, contentID: null});
    const [isUploadDisabled, setIsUploadDisabled] = React.useState(false);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });
    const [isDetailDrawerOpen, setIsDetailDrawerOpen] = React.useState(null);
    const [isImgError, setIsImgError] = React.useState(false);

    useEffect(() => {
        //현재 화면에서 가용한 row의 갯수 계산
        const rowCount = calculateAvailableTableRowCount('.ListHeaderFilter', 56);

        setDate(createDateItem());
   
        setSearchParam({
            ...searchParam,
            limit: rowCount,
        });
        setSearchResult({
            ...searchResult,
            limit: rowCount,
        });
    }, []);    

    useEffect(() => {
        //검색 파라메터가 업데이트 검색 수행
        handleSearchContentList();
    }, [searchParam]);

    useEffect(() => {
        //검색 결과가 업데이트 되었을때 처리
        //페이지 변경
        if (searchResult.totalPage !== 0 && searchResult.page > searchResult.totalPage - 1) {
            handleChangePage(searchResult.totalPage - 1);
        }
    }, [searchResult]);

    useEffect(() => {
        if (isRefresh) {
            //기존 조건은 유지한체 새로고침
            handleSearchContentList();
            setIsRefresh(false);
        }
    }, [isRefresh]);

    useEffect(() => {
        //컨텐트 필터에서 사용할 privacy level(모든 레벨)
        setPrivacyLevel(createPrivacyLevelItem(entirePrivacyLevel));
    }, [entirePrivacyLevel]);

    const handleSearchContentList = async () => {
        //아직 초기화가 안되있으면 검색 생략
        if(!searchParam.limit) return;

        // 컨텐트 리스트 검색조건에 맞게 가져오기
        const request = await getContents(searchParam);
        const { success, data } = request;
        if (success) {
            //결과 상태 업데이트
            const totalPage = Math.ceil(data.total_count / parseInt(data.limit));

            setSearchResult({
                contents: data.contents,
                totalCount: data.total_count,
                totalPage,
                page: parseInt(data.page),
            });
        } else {
            setSearchResult({
                contents: [],
                totalCount: 0,
                totalPage: 0,
                page: 0,
            });
        }
    };

    const handleKeywordUpdate = value => {
        //검색어 업데이트
        setSearchParam({
            ...searchParam,
            keyword: value,
        });
    };

    const handleRefresh = () => {
        setIsRefresh(true);
    };

    const handleChangePage = value => {
        //해당 페이지로 재검색
        setSearchParam({
            ...searchParam,
            page: value,
        });
    };

    const handleRowClick = data => {
        setContent(data);

        setIsDetailDrawerOpen(true);
    };

    const handleCloseDetail = () => {
        if(isOpenDetail) {
            setIsOpenDetail(false);
        } else if(isOpenBundleDetail) {
            setIsOpenBundleDetail(false);
        }
    };

    const handleAddContentClick = (e) => {
        setAddAnchorEl(e.currentTarget);
        setIsOpenUploadOption(true);
    }

    const handleCloseUploadOption = () => {
        setIsOpenUploadOption(false);
        setIsOpenUploadOption(null);
    };

    const renderUploadOptions = () => {
        let result = [];
        result.push(
            {
                title: <div className="Body1">Upload Content</div>,
                onClick: () => {
                    setIsOpenDetail(true);
                },
            },
            {
                title: <div className="Body1">Create Bundle</div>,
                onClick: () => {
                    setIsOpenBundleDetail(true);
                },
            },
        );
        return result;
    };

    const handleChangeKeyword = value => {
        setSearchParam({
            ...searchParam,
            keyword: value,
        });
    };

    const handleResetKeyword = () => {
        setSearchParam({
            ...searchParam,
            keyword: '',
        });
    };

    const handleChangePrivacyFilter = element => {
        setSearchParam({
            ...searchParam,
            privacy_level: element.name ? element.name.toUpperCase() : '',
        });
    };

    const handleChangeDateFilter = element => {
        let duartion = {}
        if(element.type) {
            duartion = convertDateDurationToUTC(element.type);
        }
        
        setSearchParam({
            ...searchParam,
            start_date_time: duartion.start ?? null,
            end_date_time: duartion.end ?? null,
        });
    };

    const handleChangeTypeFilter = element => {
        setSearchParam({
            ...searchParam,
            type: element.type ?? null,
        });
    };

    /* FIXME: 예전 함수들 추후 리팩터링 필요
    */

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
                setIsRefresh(true);
            } else {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    success: false,
                    text: message,
                });
            }
            
            //기타 처리
            setIsOpenDetail(false);
            setIsOpenUploadOption(false);
            setIsUploadDisabled(false);
        } catch (error) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${error.message}`,
            });
        }
    };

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
                
                setIsRefresh(true);
            }
            setIsUploadDisabled(false);
            setContentUpdateStatus({...contentUpdateStatus, isOpen: false});
            setIsOpenUploadOption(false);

        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    }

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
            setIsOpenBundleDetail(false);
            if (is_success) {
                setNotificationStatus({
                    success: true,
                    open: true,
                    text: 'Uploaded!',
                });
                setIsRefresh(true);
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
                setIsRefresh(true);
            } else {
                setNotificationStatus({ open: true, success: false, text: 'Update failed' });
                if (process.env.REACT_APP_START_TYPE === 'development') {
                    console.log(message);
                }
            }
            setIsUploadDisabled(false);
            setContentUpdateStatus({...contentUpdateStatus, isBundleOpen: false});
            setIsOpenUploadOption(false);
        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    }

    const handleDetailClose = () => {
        setIsDetailDrawerOpen(false);
        let x = document.getElementsByClassName('ContentDetail')[0];
        x.addEventListener(
            'animationend',
            e => {
                if (e.animationName === 'in-out') {
                    setContent(null);
                    x.style.display = 'none';
                }
            },
            false,
        );
    };

    const getPrivacyLevelUUID = level => {
        return privacyLevel.find(el => el.name === level).type;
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

    return (
        <div className="ListMainLayout">
            <div className="TitleLayout">
                <label className="LargeTitle Title">{pageTitle}</label>
                <Button
                    variant="contained"
                    className="AddBtn"
                    disableElevation
                    onClick={handleAddContentClick}
                >
                    <div className="CreatePlusBtn">
                        <ThickPlus color="#fff" size="16" />
                    </div>
                    <div className="ButtonText1 CreateText">Content</div>
                </Button>
                <OptionDropDown
                        isMoreOptions={isOpenUploadOption}
                        closeMoreOptions={handleCloseUploadOption}
                        anchorEl={addAnchorEl}
                        width={'172px'}
                        margin="8px 0px 0px 0px"
                        horizontalBoxPosition="right"
                        childNodes={renderUploadOptions()}
                />
            </div>
            <div className="ListHeaderFilter">
                <div className="FilterLayout">
                    <BaseSelectBox
                        title="Type"
                        item={contentType.CONTENT_TYPE}
                        onChange={handleChangeTypeFilter}
                    />
                    <BaseSelectBox
                        title="Privacy level"
                        item={privacyLevel}
                        onChange={handleChangePrivacyFilter}
                    />
                    <BaseSelectBox
                        title='Date'
                        item={date}
                        onChange={handleChangeDateFilter}/>
                </div>
                <SearchBox
                    width={display === 'mobile' ? '9rem' : '20rem'}
                    searchType={display === 'mobile' ? 'Search' : 'Search Content'}
                    onKeyPress={handleKeywordUpdate}
                    keyword={searchParam.keyword}
                    onChangeKeyword={handleChangeKeyword}
                    onResetKeyword={handleResetKeyword}
                />
            </div>

            <ContentListTable
                contents={searchResult.contents}
                onRowClick={handleRowClick}
                onRefresh={handleRefresh}
                pageParam={searchResult}
                handleChangePage={handleChangePage}
                customSettings={[]}
            />

            {isOpenDetail ? (
                <ContentUpdateModal
                        isOpen={isOpenDetail}
                        onClose={handleCloseDetail}
                        onConfirm={(values) => {onUploadContent(values); setIsUploadDisabled(true)}}
                        privacyLevelItemList={privacyLevel}
                        setNotificationStatus={setNotificationStatus}
                        title="Upload Content"
                        confirmButtonText="Upload"
                        disableConfirmButton={isUploadDisabled}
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
                    disableConfirmButton={isUploadDisabled}
                />
            ) : null}
            <BundleContentUpdateModal
                isOpen={isOpenBundleDetail}
                onClose={() => {setIsOpenBundleDetail(false); setIsUploadDisabled(false);}}
                privacyLevelItemList={privacyLevel}
                onConfirm={(values) => {onUploadBundle(values); setIsUploadDisabled(true)}}
            />
            {contentUpdateStatus.isBundleOpen ? (
                    <BundleContentUpdateModal
                        isOpen={contentUpdateStatus.isBundleOpen}
                        onClose={() => {setContentUpdateStatus({...contentUpdateStatus, isBundleOpen: false}); setIsUploadDisabled(false);}}
                        onConfirm={(values) => {onUpdateBundle(values); setIsUploadDisabled(true)}}
                        updateID={contentUpdateStatus.contentID}
                />
            ) : null}

            {/* <ContentDetail 
                content={content ? content : createDummyContent(currentUser.content_privacy_levels, currentUser)}
                userPrivacyLevels={currentUser.content_privacy_levels}
                userAssignedGroups={currentUser.assigned_groups}
                isOpen={isOpenDetail}
                isOwner={content?.creator_id === currentUser.id || !content.id ? true : false}
                handleClose={handleCloseDetail}
                setIsRefresh={setIsRefresh}
            /> */}
            {/* <BundleContentUpdateModal
                content={content ? content : createDummyContent(currentUser.content_privacy_levels, currentUser, 'bundle')}
                userPrivacyLevels={currentUser.content_privacy_levels}
                userAssignedGroups={currentUser.assigned_groups}
                isOpen={isOpenDetail}
                isOwner={content?.creator_id === currentUser.id || !content.id ? true : false}
                handleClose={handleCloseDetail}
                setIsRefresh={setIsRefresh}
            /> */}
            <ContentDetailDrawer
                isOpen={isDetailDrawerOpen}
                onClose={handleDetailClose}
                onSearchContents={setIsRefresh(true)}
                getPrivacyLevelUUID={getPrivacyLevelUUID}
                privacyLevelItem={privacyLevel}
                fetchContentAccess={fetchContentAccess}
                setNotificationStatus={setNotificationStatus}
                setIsImgError={setIsImgError}
                isImgError={isImgError}
            />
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