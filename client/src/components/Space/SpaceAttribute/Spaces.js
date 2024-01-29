import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../Style/Spaces.css';
import styles from '../Style/Spaces.module.css'
import Button from '@mui/material/Button';
import LobbyCard from '../List/LobbyCard';
import InfoModal from './InfoModal';
import CreateModal from '../List/CreateModal';
import Pagination from '../../Common/ETC/Pagination';
import LobbyTable from './LobbyTable';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import PlusIcon from '../../Common/Icon/Plus';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { decrypt } from '../../../utils/cipher';
import { fetchCurrentUserData, fetchPrivacyLevelData } from '../../../actions';
import DigitalExpertExternalApp from '../List/DigitalExpertExternalApp';
import DigitalExpert from '../List/DigitalExpert';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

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

const spaceCreateBtnStyle = {
    display: 'flex',
    height: '48px',
    borderRadius: '20px',
    backgroundColor: '#3E7BFA',
    color: 'white',
    boxShadow: 'none',
    textTransform: 'none',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: '0.75rem',
    paddingBottom: '0.75rem',
};

// start tmp data
const dateLevelCombo = [
    { type: 'today', name: 'Today', filter: 'date' },
    { type: 'last_1_week', name: 'Last 1 Week', filter: 'date' },
    { type: 'last_6_month', name: 'Last 6 Month', filter: 'date' },
];
// end tmp data

const Spaces = props => {
    const { setIsRefresh, isRefresh } = props;
    const dispatch = useDispatch();
    const {display} = useDisplay();
    const [spaces, setSpaces] = useState([]);
    const [space, setSpace] = useState(null);
    const [keyword, setKeyword] = useState('');
    const current_user = useSelector(state => state.current_user.data);
    const [selectedRow, setSelectedRow] = useState('');
    const [isTableView, setIsTableView] = useState(true);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [pageParam, setPageParam] = useState(initParam.pageParam);
    const [searchParam, setSearchParam] = useState(initParam.searchParam);
    const [isDetail, setIsDetail] = useState(false);
    const [customerLevelCombo, setCustomerLevelCombo] = React.useState([]);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [isOpenLLM, setIsOpenLLM] = useState(null);
    const digitalExpertAppAddress = useRef(null);

    useEffect(() => {
        dispatch(fetchPrivacyLevelData());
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
        if(!current_user || !current_user.digital_expert?.is_available) return;

        try {
            const app_address = decrypt(current_user.digital_expert.app_address);
            digitalExpertAppAddress.current = app_address;
        } catch (error) {
            console.log(error.message);
        }
    }, [current_user]);

    React.useEffect(() => {
        if (current_user && current_user.assigned_groups.length > 0) {
            let result = [];
            for (let element of current_user.assigned_groups) {
                result.push({
                    type: element.id,
                    name: element.path,
                    filter: 'attribute',
                });
            }
            setCustomerLevelCombo(result);
        }
    }, [current_user]);

    useEffect(() => {
        if (!isRefresh) return;
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
        setIsRefresh(false);
        setKeyword('');
    }, [isRefresh]);

    const fetchList = async (searchParam, page) => {
        const request = await axios.get(
            `/api/spaces?privacy_level=${searchParam.privacy_level}&company_name=${searchParam.company_name}&content_type=${searchParam.content_type}&keyword=${searchParam.keyword}&creator_name=${searchParam.creator_name}&is_invited=${searchParam.is_invited}&start_date_time=${searchParam.start_date_time}&end_date_time=${searchParam.end_date_time}&sort_key=${searchParam.sort_key}&sort_order=${searchParam.sort_order}&attribute=${searchParam.attribute}&page=${page.currentPage}&limit=${page.limit}`,
            await checkTokenExpire(),
        );

        return request.data;
    };

    const handleSearchSpaceList = async (paramSearch, paramPage) => {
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
            setSpaces(result.spaces);

            return true;
        }
        else{
            setSpaces([]);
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
        let searchOption = searchParam;
        searchOption = {
            ...searchOption,
            keyword: keyword,
        };

        const spaceList = await handleSearchSpaceList(searchOption, pageParam);
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        if (result.currentPage >= 0) {
            handleSearchSpaceList(searchParam, result);
            setPageParam(result);
        }
    };

    const renderCard = () => {
        if (spaces.length === 0) return;

        const result = [];
        for (let i = 0; i < spaces.length; i++) {
            result.push(
                <LobbyCard
                    key={spaces[i].id}
                    space={spaces[i]}
                    isInvited={spaces[i].is_invited}
                    onClick={() => setSpace(spaces[i])}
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
        setSpace(null);
        setSelectedRow('');
    };

    const handleOpenCreateSpaceClick = () => {
        setIsCreateSpace(true);
        dispatch(fetchCurrentUserData());
    };

    const handleCreateSpaceClick = () => {
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
        setIsCreateSpace(false);
    };

    const handleCloseCreateSpaceClick = () => {
        setIsCreateSpace(false);
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleResetKeyword = () => {
        setKeyword('');
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
    };

    const handleChangeFilterOption = element => {
        if (Object.keys(element).length === 0) {
            handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
            return;
        }
        switch (element.filter) {
            case 'date': {
                const date = new Date();
                let startDate = new Date(
                    date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0
                );
                let lastDate = date;

                if (element.name === 'Today'){
                    startDate = new Date(
                        date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0
                    );
                    lastDate = new Date(
                        date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59
                    );
                }
                else if (element.name === 'Last 1 Week'){
                    startDate = new Date(
                        date.getFullYear(), date.getMonth(), date.getDate() - 7, 0, 0, 0
                    );
                }
                else if (element.name === 'Last 6 Month'){
                    startDate = new Date(
                        date.getFullYear(), date.getMonth() - 6, date.getDate(), 0, 0, 0
                    );
                }

                let searchOption = searchParam;
                searchOption = {
                    ...searchOption,
                    start_date_time: startDate.toISOString(),
                    end_date_time: lastDate.toISOString(),
                };
                handleSearchSpaceList(searchOption, initParam.pageParam);
                return;
            }
            case 'attribute': {
                let searchOption = searchParam;
                searchOption = {
                    ...searchOption,
                    attribute: element.type,
                };
                handleSearchSpaceList(searchOption, initParam.pageParam);
                return;
            }
            default:
                return;
        }
    };

    const handleLLMOpen = () => {
        if(!isOpenLLM){
            setIsOpenLLM(true);
        } else {
            setIsOpenLLM(false);
        }
    };

    return (
        <div className="SpacesMainLayout">
            <div className="SpacesPageLayout">
                <div className="TitleLayout">
                    <label className="LargeTitle Title">Home</label>
                    <Button
                        variant="contained"
                        disableElevation
                        onClick={handleOpenCreateSpaceClick}
                        sx={spaceCreateBtnStyle}
                    >
                        <div className="CreatePlusBtn">
                            <ThickPlus color="#fff" size="16" />
                        </div>
                        <div className="ButtonText1 CreateText">New Space</div>
                    </Button>
                </div>
                <div className={`SpacesHeaderBottom ${display === 'mobile' ? styles.CustomHeaderBottomMobile : null}`}>
                    <div className="SpaceFilterContainer">
                        <BaseSelectBox
                            title="Date"
                            item={dateLevelCombo}
                            isRefresh={isRefresh}
                            onChange={handleChangeFilterOption}
                        />
                        <BaseSelectBox
                            title="Attribute"
                            item={customerLevelCombo}
                            isRefresh={isRefresh}
                            onChange={handleChangeFilterOption}
                        />
                    </div>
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
                            spaces={spaces}
                            onRowClick={handleRowClick}
                            selectedRow={selectedRow}
                            onOpenSpace={space => setSpace(space)}
                            onRefresh={handleRefresh}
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
                {space && (
                    <InfoModal
                        space={space}
                        currentUser={current_user.id}
                        onClose={handleCloseClickSpace}
                    />
                )}
                {privacy_level && privacy_level.length > 0 && (
                    <CreateModal
                        privacy_level={privacy_level}
                        isOpen={isCreateSpace}
                        onCreate={handleCreateSpaceClick}
                        onClose={handleCloseCreateSpaceClick}
                    />
                )}
            </div>
            {digitalExpertAppAddress.current ? (<>
                <DigitalExpert handleDigitalExpertOpen={handleLLMOpen}></DigitalExpert>
                <DigitalExpertExternalApp 
                    src={digitalExpertAppAddress.current} 
                    isDisplay={isOpenLLM}
                    setIsOpenLLM={setIsOpenLLM}
                    > 
                </DigitalExpertExternalApp>
            </>) : null}
        </div>
    );
};

export default Spaces;
