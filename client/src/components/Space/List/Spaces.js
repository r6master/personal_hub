import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import SpaceDetail from '../Common/SpaceDetail';
import LobbyTable from './LobbyTable';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import '../Style/Spaces.css';
import { createDummySpace } from '../Common/SpaceHelper';
import { decrypt } from '../../../utils/cipher';
import { calculateAvailableTableRowCount } from '../../../utils/domElement'
import { getSpaces } from '../../../actions/db';
import DigitalExpert from './DigitalExpert';
import Chat from '../../Chat/Chat';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

const Spaces = () => {
    const currentUser = useSelector(state => state.current_user.data);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const { display } = useDisplay();
    const [space, setSpace] = useState(null);
    const [isRefresh, setIsRefresh] = useState(false);
    const [isOpenDetail, setIsOpenDetail] = useState(false);
    const [privacyLevel, setPrivacyLevel] = React.useState([]);
    const [isOpenChat, setIsOpenChat] = useState(null);
    const digitalExpertAppAddress = useRef(null);
    const [param, setParam] = useState({
        content_type: '',
        keyword: '',
        creator_name: '',
        company_name: '',
        privacy_level: '',
        duration: '',
        sort_key: 'time_created',
        sort_order: 'DESC',
        is_invited: '',
        limit: null,       //limit는 조회와 출력을 위해 모두 필요함
    });
    const [searchResult, setSearchResult] = useState({
        spaces: [],
        totalCount: 0,
        totalPage: 0,
        page: 0,
        limit: null,       //limit는 조회와 출력을 위해 모두 필요함
    });

    useEffect(() => {
        //현재 화면에서 가용한 row의 갯수 계산
        const rowCount = calculateAvailableTableRowCount('.SpacesHeaderBottom', 56);
   
        setParam({
            ...param,
            limit: rowCount,
        });
        setSearchResult({
            ...searchResult,
            limit: rowCount,
        });
    }, []);

    useEffect(() => {
        //검색 파라메터가 업데이트 검색 수행
        handleSearchSpaceList();
    }, [param]);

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
        } catch (error) {
            console.log(error.message);
        }
    }, [currentUser]);

    useEffect(() => {
        let tempObject = [];
        //스페이스 필터에서 사용할 privacy level(모든 레벨)
        privacy_level.map(element => {
            tempObject.push({
                type: element.id,
                name: element.level.toLowerCase(),
                description: element.description,
            });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const handleSearchSpaceList = async () => {
        //아직 초기화가 안되있으면 검색 생략
        if(!param.limit) return;

        // 스페이스 리스트 검색조건에 맞게 가져오기
        let request = await getSpaces(param);
        const { success, data } = request;
        if (success) {
            //결과 상태 업데이트
            const totalPage = Math.ceil(data.total_count / parseInt(data.limit));

            setSearchResult({
                spaces: data.spaces,
                totalCount: data.total_count,
                totalPage,
                page: parseInt(data.page),
            });
        } else {
            setSearchResult({
                spaces: [],
                totalCount: 0,
                totalPage: 0,
                page: 0,
            });
        }
    };

    const handleKeywordUpdate = value => {
        //검색어 업데이트
        setParam({
            ...param,
            keyword: value,
        });
    };

    const handleRefresh = async () => {
        setIsRefresh(true);
    };

    const handleChangePage = value => {
        //해당 페이지로 재검색
        setParam({
            ...param,
            page: value,
        });
    };

    const handleRowClick = data => {
        setSpace(data);
        setIsOpenDetail(true);
    };

    const handleCloseDetail = () => {
        setIsOpenDetail(false);
    };

    const handleOpenCreateSpaceClick = async () => {
        //더미 데이터 생성
        setSpace({
            id: null,
            title: '',
            description: '',
            privacy_level: null,
            groups: [],
        });

        setIsOpenDetail(true);

    };

    const handleChangeKeyword = value => {
        setParam({
            ...param,
            keyword: value,
        });
    };

    const handleResetKeyword = () => {
        setParam({
            ...param,
            keyword: '',
        });
    };

    const handleChangePrivacyOption = element => {
        setParam({
            ...param,
            privacy_level: element.name ? element.name.toUpperCase() : '',
        });
    };

    const handleDigitalExpertChatOpen = () => {
        setIsOpenChat(!isOpenChat);
    };

    return (
        <div className="SpacesMainLayout">
            <div className="SpacesPageLayout">
                <div className="TitleLayout">
                    <label className="LargeTitle Title">Space</label>
                    <Button
                        variant="contained"
                        className="AddSpaceBtn"
                        disableElevation
                        onClick={handleOpenCreateSpaceClick}
                    >
                        <div className="CreatePlusBtn">
                            <ThickPlus color="#fff" size="16" />
                        </div>
                        <div className="ButtonText1 CreateText">Space</div>
                    </Button>
                </div>
                <div className="SpacesHeaderBottom">
                    <SearchBox
                        width={display === 'mobile' ? '9rem' : '20rem'}
                        searchType={display === 'mobile' ? 'Search' : 'Search Space'}
                        onKeyPress={handleKeywordUpdate}
                        keyword={param.keyword}
                        onChangeKeyword={handleChangeKeyword}
                        onResetKeyword={handleResetKeyword}
                    />
                    <BaseSelectBox
                        title="Privacy level"
                        item={privacyLevel}
                        onChange={handleChangePrivacyOption}
                    />
                </div>

                <LobbyTable
                    spaces={searchResult.spaces}
                    onRowClick={handleRowClick}
                    // handleOpenDetail={space => setSpace(space)}
                    onRefresh={handleRefresh}
                    pageParam={searchResult}
                    handleChangePage={handleChangePage}
                />

                {isOpenDetail && (
                    <SpaceDetail
                        space={space ? space : createDummySpace(currentUser.space_privacy_levels)}
                        userPrivacyLevels={currentUser.space_privacy_levels}
                        userAssignedGroups={currentUser.assigned_groups}
                        isOpen={isOpenDetail}
                        isOwner={space?.creator_id === currentUser.id || !space.id ? true : false}
                        handleClose={handleCloseDetail}
                        setIsRefresh={setIsRefresh}
                    />
                )}
            </div>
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
                        />
                    ) : null}
                </>
            ) : null}
        </div>
    );
};

export default Spaces;