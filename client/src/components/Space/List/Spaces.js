import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import SpaceDetail from '../SpaceCommon/SpaceDetail';
import SpaceListTable from './SpaceListTable';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import '../Style/Spaces.css';
import '../../../zinnoSPACE.css';
import { createDummySpace } from '../SpaceCommon/SpaceHelper';
import { decrypt } from '../../../utils/cipher';
import { calculateAvailableTableRowCount } from '../../../utils/domElement';
import {
    createPrivacyLevelItem,
    createDateItem,
    createGroupItem,
    convertDateDurationToUTC,
} from '../../../utils/filter';
import {
    findCustomSetting,
    findAlternativeName,
    findUserCustomSetting,
} from '../../../utils/custom';
import { getSpaces, createSpace, openContent } from '../../../actions/db';
import DigitalExpert from './DigitalExpert';
import Chat from '../../Chat/Chat';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import { useHistory } from 'react-router-dom';

const Spaces = () => {
    const companyCustomSettings = useSelector(state => state.company.data.custom_settings);
    const currentUser = useSelector(state => state.current_user.data);
    const entirePrivacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const history = useHistory();
    const { display } = useDisplay();
    const [space, setSpace] = useState(null);
    const [pageTitle, setPageTitle] = useState('Space');
    const [isRefresh, setIsRefresh] = useState(false);
    const [isOpenDetail, setIsOpenDetail] = useState(false);
    const [privacyLevel, setPrivacyLevel] = React.useState([]);
    const [date, setDate] = React.useState([]);
    const [group, setGroup] = React.useState([]);
    const [isOpenChat, setIsOpenChat] = useState(null);
    const [isViewMode, setIsViewMode] = useState(false);
    const digitalExpertAppAddress = useRef(null);
    const [searchParam, setSearchParam] = useState({
        content_type: null,
        keyword: '',
        creator_name: null,
        company_name: null,
        privacy_level: null,
        duration: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
        is_invited: null,
        limit: null, //limit는 조회와 출력을 위해 모두 필요함
    });
    const [searchResult, setSearchResult] = useState({
        spaces: [],
        totalCount: 0,
        totalPage: 0,
        page: 0,
        limit: null, //limit는 조회와 출력을 위해 모두 필요함
    });

    useEffect(() => {
        //현재 화면에서 가용한 row의 갯수 계산
        const rowCount = calculateAvailableTableRowCount('.ListHeaderFilterBox', 56);
   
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
        if (!companyCustomSettings) return;
        //회사 레벨에서 custom settings 존재하는 경우 적용
        const dateFilter = findCustomSetting(companyCustomSettings, 'space', 'filter', 'date');
        if (dateFilter.length > 0) {
            setDate(createDateItem());
        }

        const groupFilter = findCustomSetting(companyCustomSettings, 'space', 'filter', 'group');
        if (groupFilter.length > 0) {
            setGroup(createGroupItem(currentUser.assigned_groups));
        }
    }, [companyCustomSettings]);

    useEffect(() => {
        //검색 파라메터가 업데이트 검색 수행
        handleSearchSpaceList();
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
            handleSearchSpaceList();
            setIsRefresh(false);
        }
    }, [isRefresh]);

    useEffect(() => {
        if (!currentUser || !currentUser.digital_expert?.is_available) return;

        try {
            const app_address = decrypt(currentUser.digital_expert.app_address);
            digitalExpertAppAddress.current = app_address;

            //커스텀 메뉴 있으면 적용
            const customTitle = findUserCustomSetting(
                currentUser.menu,
                'main_menus',
                'url',
                '/space/lobby',
            );
            if (customTitle) {
                setPageTitle(customTitle.feature_name);
            }
        } catch (error) {
            console.log(error.message);
        }
    }, [currentUser]);

    useEffect(() => {
        //스페이스 필터에서 사용할 privacy level(모든 레벨)
        setPrivacyLevel(createPrivacyLevelItem(entirePrivacyLevel));
    }, [entirePrivacyLevel]);

    const handleSearchSpaceList = async () => {
        //아직 초기화가 안되있으면 검색 생략
        if (!searchParam.limit) return;

        // 스페이스 리스트 검색조건에 맞게 가져오기
        const request = await getSpaces(searchParam);
        const { success, data } = request;
        if (success) {
            //결과 상태 업데이트
            const totalPage = Math.ceil(data.total_count / parseInt(data.limit));

            setSearchResult({
                ...searchResult,
                spaces: data.spaces,
                totalCount: data.total_count,
                totalPage: totalPage,
                page: data.page,
            });
        } else {
            setSearchResult({
                ...searchResult,
                spaces: [],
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

    const handleRefresh = async () => {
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
        setSpace(data);
        setIsOpenDetail(true);
        setIsViewMode(true);
    };

    const handleUpdateClick = (space) => {
        setSpace(space);
        setIsOpenDetail(true);
    }

    const handleDeleteClick = (space) => {
        setSpace(space);
        setIsOpenDetail(false);
    }

    const handleCloseDetail = () => {
        setIsOpenDetail(false);
        setSpace(null);
        if(isViewMode) {
            setIsViewMode(false);
        }
    };

    const handleOpenCreateSpaceClick = async () => {
        //더미 데이터 생성
        const dummy = createDummySpace(currentUser.space_privacy_levels, currentUser);
        setSpace(dummy);

        setIsOpenDetail(true);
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
        let duartion = {};
        if (element.type) {
            duartion = convertDateDurationToUTC(element.type);
        }

        setSearchParam({
            ...searchParam,
            start_date_time: duartion.start ?? null,
            end_date_time: duartion.end ?? null,
        });
    };

    const handleChangeGroupFilter = element => {
        setSearchParam({
            ...searchParam,
            group: element.type ?? null,
        });
    };

    const handleDigitalExpertChatOpen = () => {
        setIsOpenChat(!isOpenChat);
    };

    const handleClickReference = async(metaData) => {
        let isSuccess = false;

        //스페이스를 생성
        const dummy = createDummySpace(currentUser.space_privacy_levels, currentUser);
        const createRequest = await createSpace({ ...dummy, privacy_level: 'PRIVATE', title: `Digital Experted Space for ${currentUser.first_name} ${currentUser.last_name}`});

        isSuccess = createRequest.success;
        
        if(isSuccess) {
            //대상 컨텐트 id 추출
            const parts = metaData.source.split('/');
            const contentID = parts[parts.length - 2];
        
            //컨텐트 오픈처리
            const openRequest = await openContent(createRequest.spaceID, contentID);
            isSuccess = openRequest.success;
        }
        
        //스페이스 입장
        if (isSuccess) {
            history.push({
                pathname: `/space/view`,
                search: `?space_id=${createRequest.spaceID}&page=${metaData.page}`,
            });
         
        } else {
            //에러메시지 표시
            console.log('error during create space and open content');
        }
    }


    return (
        <div className="ListMainLayout" style={{ padding: display === 'mobile' ? '4px' : '' }}>
            <div className="TitleLayout">
                <label className="LargeTitle Title">{pageTitle}</label>
                <Button
                    variant="contained"
                    className="AddBtn"
                    disableElevation
                    onClick={handleOpenCreateSpaceClick}
                >
                    <div className="CreatePlusBtn">
                        <ThickPlus color="#fff" size="16" />
                    </div>
                    <div className="ButtonTitleWhite">Space</div>
                </Button>
            </div>
            <div className="ListHeaderFilterBox">
                <div className="FilterLayout">
                    {date.length > 0 && (
                        <BaseSelectBox
                            title={
                                findAlternativeName(
                                    companyCustomSettings,
                                    'space',
                                    'filter',
                                    'date',
                                ) ?? 'Date'
                            }
                            item={date}
                            onChange={handleChangeDateFilter}
                        />
                    )}
                    {group.length > 0 && (
                        <BaseSelectBox
                            title={
                                findAlternativeName(
                                    companyCustomSettings,
                                    'space',
                                    'filter',
                                    'group',
                                ) ?? 'Group'
                            }
                            item={group}
                            onChange={handleChangeGroupFilter}
                        />
                    )}
                    <BaseSelectBox
                        title="Privacy level"
                        item={privacyLevel}
                        onChange={handleChangePrivacyFilter}
                    />
                </div>
                <SearchBox
                    width={display === 'mobile' ? '9rem' : '20rem'}
                    searchType={display === 'mobile' ? 'Search' : 'Search Space'}
                    onKeyPress={handleKeywordUpdate}
                    keyword={searchParam.keyword}
                    onChangeKeyword={handleChangeKeyword}
                    onResetKeyword={handleResetKeyword}
                />
            </div>

            <SpaceListTable
                spaces={searchResult.spaces}
                onRowClick={handleRowClick}
                onUpdateClick={handleUpdateClick}
                onDeleteClick={handleDeleteClick}
                selectedSpace={space}
                onRefresh={handleRefresh}
                pageParam={searchResult}
                handleChangePage={handleChangePage}
                customSettings={companyCustomSettings}
            />

            {isOpenDetail && (
                <SpaceDetail
                    space={space}
                    userPrivacyLevels={currentUser.space_privacy_levels}
                    userAssignedGroups={currentUser.assigned_groups}
                    isOpen={isOpenDetail}
                    isOwner={space?.creator_id === currentUser.id || !space.id ? true : false}
                    handleClose={handleCloseDetail}
                    setIsRefresh={setIsRefresh}
                    isViewMode={isViewMode}
                />
            )}
            {digitalExpertAppAddress.current ? (
                <>
                    <DigitalExpert
                        handleDigitalExpertOpen={handleDigitalExpertChatOpen}
                        isDisplay={!isOpenChat}
                    ></DigitalExpert>
                    {isOpenChat ? (
                        <Chat
                            isDigitalExpertOnlyMode={true}
                            isDisplay={isOpenChat}
                            onChatClose={handleDigitalExpertChatOpen}
                            onOpenSpaceWithRef={handleClickReference}
                            isInSpace={false}
                        />
                    ) : null}
                </>
            ) : null}
        </div>
    );
};

export default Spaces;
