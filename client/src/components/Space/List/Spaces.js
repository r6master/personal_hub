import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import LobbyCard from './LobbyCard';
import InfoModal from './InfoModal';
import CreateModal from './CreateModal';
import Notification from '../../Common/ETC/Notification';
import Pagination from '../../Common/ETC/Pagination';
import LobbyTable from './LobbyTable';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import ButtonBaseFrames from '../../Common/Button/BaseFrame';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import PlusIcon from '../../Common/Icon/Plus';
import '../Style/Spaces.css';
import { addSpaceListData, resetSpaceList } from '../../../actions';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';

let initParam = {
    searchParam: {
        content_type: null,
        keyword: null,
        creator_name: '',
        company_name: '',
        privacy_level: null,
        duration: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
        is_invited: null,
    },
    pageParam: {
        limit: 9,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    },
};

const Spaces = props => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const [keyword, setKeyword] = useState('');
    const current_user = useSelector(state => state.current_user);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [privacyLevel, setPrivacyLevel] = useState({});
    const [selectedRow, setSelectedRow] = useState('');
    const [isTableView, setIsTableView] = useState(true);
    const [isSpaceInfo, setIsSpaceInfo] = useState(false);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [pageParam, setPageParam] = useState(initParam.pageParam);
    const [searchParam, setSearchParam] = useState(initParam.searchParam);
    const [isDetail, setIsDetail] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        if (document.body.clientHeight <= 820) {
            initParam = {
                ...initParam,
                pageParam: {
                    ...initParam.pageParam,
                    limit: 7,
                },
            };
        }
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
        return () => {
            handleChangePage(0);
            setKeyword('');
        };
    }, []);

    useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            tempObject.push({ type: element.id, name: element.level.toLowerCase() });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const fetchList = async (searchParam, page) => {
        const request = await axios.get(
            `/api/spaces?privacy_level=${searchParam.privacy_level}&company_name=${searchParam.company_name}&content_type=${searchParam.content_type}&keyword=${searchParam.keyword}&creator_name=${searchParam.creator_name}&is_invited=${searchParam.is_invited}&duration=${searchParam.duration}&sort_key=${searchParam.sort_key}&sort_order=${searchParam.sort_order}&page=${page.currentPage}&limit=${page.limit}`,
            await checkTokenExpire(),
        );
        return request.data;
    };

    const handlePageLoad = () => {
        setIsLoading(prev => !prev);
    };

    const handleSearchSpaceList = async (paramSearch, paramPage) => {
        dispatch(resetSpaceList());
        let spacesData = await fetchList(paramSearch, paramPage);
        const { is_success, result, message } = spacesData;
        if (is_success) {
            const totalPage = Math.ceil(result.total_count / parseInt(result.limit));
            const currentPage = parseInt(result.page);

            if (currentPage > totalPage - 1) handleChangePage(totalPage - 1);

            setPageParam({
                limit: parseInt(result.limit),
                totalCount: result.total_count,
                totalPage: totalPage,
                currentPage: currentPage,
            });
            setSearchParam(paramSearch);
            dispatch(addSpaceListData(result.spaces));
            return true;
        }
        console.error('Error cannot fetch space list');
        return console.error(`Error: ${message}`);
    };

    const handleDetailSearchCancel = () => {
        let result = isDetail;

        if (isDetail) {
            result = false;
        } else {
            result = true;
        }
        setIsDetail(result);
    };

    const handleSearch = value => {
        let searchOption = searchParam;
        searchOption = {
            ...searchOption,
            keyword: value,
        };

        setSearchParam(searchOption);
        handleSearchSpaceList(searchOption, initParam.pageParam);
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        let searchOption = searchParam;
        searchOption = {
            ...searchOption,
            keyword: keyword,
        };

        const spaceList = await handleSearchSpaceList(searchOption, pageParam);
        if (spaceList) {
            setIsRefreshing(false);
        }
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        dispatch(resetSpaceList());
        handleSearchSpaceList(searchParam, result);
        setPageParam(result);
    };

    const renderCard = () => {
        if (spaces.spaces.length === 0) return;

        const result = [];
        for (let i = 0; i < spaces.spaces.length; i++) {
            result.push(
                <LobbyCard
                    key={spaces.spaces[i].id}
                    space={spaces.spaces[i]}
                    isInvited={spaces.spaces[i].is_invited}
                    onClick={() => setIsSpaceInfo(true)}
                    onRefresh={handleRefresh}
                />,
            );
        }
        return result;
    };

    const handleRowClick = data => {
        if (selectedRow === data.id) return;
        setSelectedRow(data.id);
    };

    const handleCloseClickSpace = () => {
        setIsSpaceInfo(false);
        setSelectedRow('');
    };

    const handleOpenCreateSpaceClick = () => {
        setIsCreateSpace(true);
    };

    const handleCreateSpaceClick = () => {
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
        setIsCreateSpace(false);
    };

    const handleCloseCreateSpaceClick = () => {
        setIsCreateSpace(false);
    };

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

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleResetKeyword = () => {
        setKeyword('');
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
    };

    const handleChangePrivacyOption = element => {
        let searchOption = searchParam;
        searchOption = {
            ...searchOption,
            privacy_level: element.name ? element.name.toUpperCase() : null,
        };
        handleSearchSpaceList(searchOption, initParam.pageParam);
    };

    return (
        <div className="SpacesMainLayout">
            <div className="SpacesPageLayout">
                <div className="TitleLayout">
                    <label className="LargeTitle Title">Space</label>
                    <Button
                        variant="contained"
                        className="SpacesCreateBtn"
                        onClick={handleOpenCreateSpaceClick}
                    >
                        <div className="CreatePlusBtn">
                            <ThickPlus color="#fff" size="16" />
                        </div>
                        <div className="ButtonText1 CreateText">New Space</div>
                    </Button>
                </div>
                <div className="SpacesHeaderBottom">
                    <BaseSelectBox
                        title="Privacy level"
                        item={[
                            { type: 'b51529fa-4f5c-4e3f-96a7-347c3bdff769', name: 'company' },
                            { type: '1f2e980f-c997-47f8-b018-435ab980e5d8', name: 'public' },
                        ]}
                        onChange={handleChangePrivacyOption}
                        arrowColor={'#9E9EA7'}
                        arrowClickcolor={'#FFFFFF'}
                    />
                    <SearchBox
                        height="3rem"
                        width="20.75rem"
                        searchType="Search Space"
                        onKeyPress={handleSearch}
                        keyword={keyword}
                        onChangeKeyword={handleChangeKeyword}
                        onDetailSearchCancel={handleDetailSearchCancel}
                        onResetKeyword={handleResetKeyword}
                    />
                </div>

                {spaces.length !== 0 &&
                    (isTableView ? (
                        <LobbyTable
                            onRowClick={handleRowClick}
                            selectedRow={selectedRow}
                            onOpenSpace={() => setIsSpaceInfo(true)}
                            onRefresh={handleRefresh}
                            isSpaceInfo={isSpaceInfo}
                            pageParam={pageParam}
                            handleChangePage={handleChangePage}
                        />
                    ) : (
                        <div className="ContentLayout">
                            <button
                                className="CreateSpaceContainer"
                                onClick={handleOpenCreateSpaceClick}
                            >
                                <div className="CreateSpaceShadowBox">
                                    <PlusIcon size={35} color={'#3E7BFA'} />
                                </div>
                                <label className="CreateSpaceLabel SmallTitle">Create Space</label>
                            </button>
                            {renderCard()}
                            {pageParam.totalPage > 0 && (
                                <Pagination page={pageParam} onChangePage={handleChangePage} />
                            )}
                        </div>
                    ))}
                {spaces.space !== null && (
                    <InfoModal
                        isOpen={isSpaceInfo}
                        space={spaces.space}
                        currentUser={current_user.data.id}
                        onClose={handleCloseClickSpace}
                        onNotificationOpen={handleNotificationOpen}
                        onLoad={handlePageLoad}
                    />
                )}
                <CreateModal
                    isOpen={isCreateSpace}
                    onCreate={handleCreateSpaceClick}
                    onClose={handleCloseCreateSpaceClick}
                />
            </div>
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
};

export default Spaces;
