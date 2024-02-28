import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import ContentListTable from './ContentListTable';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import Dropdown from '../../Common/ETC/Dropdown';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import { createDummyBundle, createDummyContent } from '../ContentCommon/ContentHelper';
import { calculateAvailableTableRowCount } from '../../../utils/domElement'
import { createPrivacyLevelItem, createDateItem, convertDateDurationToUTC } from '../../../utils/filter'
import { getContents } from '../../../actions/db';
import * as contentType from '../type';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import ContentDetailDrawer from './ContentDetailDrawer';
import InfoNotification from '../../Common/ETC/InfoNotification';
import ContentDetail from '../ContentCommon/ContentDetail';
import BundleDetail from '../ContentCommon/BundleDetail';
import '../Style/Contents.css';
import '../../../zinnoSPACE.css';

const Contents = () => {
    const currentUser = useSelector(state => state.current_user.data);
    const entirePrivacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const { display } = useDisplay();
    const [content, setContent] = useState(null);
    const [pageTitle, setPageTitle] = useState('Content');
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

    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });
    const [isDetailDrawerOpen, setIsDetailDrawerOpen] = React.useState(false);

    useEffect(() => {
        //현재 화면에서 가용한 row의 갯수 계산
        const rowCount = calculateAvailableTableRowCount('.ListHeaderFilterBox', 56);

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

    const handleDetailClick = data => {
        setContent(data);
        setIsOpenDetail(true);
    };

    const handleCloseDetailDrawer = () => {
        setContent(null);
        setIsDetailDrawerOpen(false);
    };

    const handleCloseDetail = () => {
        if(isOpenDetail) {
            setIsOpenDetail(false);
            setContent(null);
        } else if(isOpenBundleDetail) {
            setIsOpenBundleDetail(false);
            setContent(null);
        }
    };

    const handleAddContentClick = (e) => {
        setIsOpenUploadOption(true);
    }

    const handleCloseUploadOption = () => {
        setIsOpenUploadOption(false);
    };

    const handleCreateOptionClick = (option) => {
        if(option.value === 'content') {
            const dummy = createDummyContent(currentUser.space_privacy_levels, currentUser);
            setContent(dummy);
            setIsOpenDetail(true);
        } else {
            const dummy = createDummyBundle(currentUser.space_privacy_levels, currentUser);
            setContent(dummy);
            setIsOpenBundleDetail(true);
        }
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
        <div className="DetailListLayout">
            <div className={isDetailDrawerOpen ? 'ListMainLayout ShowDetail' : 'ListMainLayout'}>
                <div className="TitleLayout Black Size30 Weight600">
                    <label className="LargeTitle Title">{pageTitle}</label>
                    <Dropdown
                        isOpen={isOpenUploadOption}
                        parentButton={(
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
                        )}
                        options={[
                            { value: 'content', label: 'Upload Content'},
                            { value: 'bundle', label: 'Create Bundle' },]
                        }
                        onOptionClick={handleCreateOptionClick}
                        handleClose={handleCloseUploadOption}
                    />
                </div>
                <div className="ListHeaderFilterBox">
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
                    onDetailClick={handleDetailClick}
                    selectedContent={content}
                    onRefresh={handleRefresh}
                    pageParam={searchResult}
                    handleChangePage={handleChangePage}
                    customSettings={[]}
                />

                {isOpenDetail && (
                <ContentDetail 
                    content={content}
                    userPrivacyLevels={currentUser.content_privacy_levels}
                    userAssignedGroups={currentUser.assigned_groups}
                    isOpen={isOpenDetail}
                    isOwner={content?.creator_id === currentUser.id || !content?.id ? true : false}
                    handleClose={handleCloseDetail}
                    setIsRefresh={setIsRefresh}
                />)}
                {isOpenBundleDetail && (
                <BundleDetail 
                    content={content}
                    userPrivacyLevels={currentUser.content_privacy_levels}
                    userAssignedGroups={currentUser.assigned_groups}
                    isOpen={isOpenBundleDetail}
                    isOwner={content?.creator_id === currentUser.id || !content?.id ? true : false}
                    handleClose={handleCloseDetail}
                    setIsRefresh={setIsRefresh}
                />)}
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
            {content &&
                <ContentDetailDrawer
                    isOpen={isDetailDrawerOpen}
                    content={content}
                    isOwner={content?.creator_id === currentUser.id || !content?.id ? true : false}
                    onClose={handleCloseDetailDrawer}
                />
            }
        </div>
    );
};

export default Contents;