import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import LobbyCard from './LobbyCard';
import InfoModal from './InfoModal';
import CreateModal from './CreateModal';
import Pagination from '../../Common/ETC/Pagination';
import LobbyTable from './LobbyTable';
import SearchBox from '../../Common/ETC/SearchBox';
import ThickPlus from '../../Common/Icon/ThickPlus';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import PlusIcon from '../../Common/Icon/Plus';
import LLMIcon from '../../Common/Icon/LLM.svg';
import '../Style/Spaces.css';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { fetchCurrentUserData, fetchPrivacyLevelData } from '../../../actions';
import ExternalLink from './ExternalLink';
import { set } from 'date-fns';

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

const Spaces = props => {
    const { setIsRefresh, isRefresh } = props;
    const dispatch = useDispatch();
    const [spaces, setSpaces] = useState([]);
    const [space, setSpace] = useState(null);
    const [keyword, setKeyword] = useState('');
    const current_user = useSelector(state => state.current_user);
    const [selectedRow, setSelectedRow] = useState('');
    const [isTableView, setIsTableView] = useState(true);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [pageParam, setPageParam] = useState(initParam.pageParam);
    const [searchParam, setSearchParam] = useState(initParam.searchParam);
    const [isDetail, setIsDetail] = useState(false);
    const [privacyLevel, setPrivacyLevel] = React.useState([]);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [isOpenLLM, setIsOpenLLM] = useState(null);

    useEffect(() => {
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
        return () => {
            handleChangePage(0);
            setKeyword('');
        };
    }, []);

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

    useEffect(() => {
        if (!isRefresh) return;
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
        setIsRefresh(false);
        setKeyword('');
    }, [isRefresh]);

    useEffect(() => {
        // if(isOpenLLM === null) return;

        // //display ExternalLink component when isOpenLLM is true, hide when isOpenLLM is false
        // if(isOpenLLM){
        //     ExternalLink
        //     externalLink.style.display = 'block';
        // } else {
        //     externalLink.style.display = 'none';
        // }
    }, [isOpenLLM]);

    const fetchList = async (searchParam, page) => {
        const request = await axios.get(
            `/api/spaces?privacy_level=${searchParam.privacy_level}&company_name=${searchParam.company_name}&content_type=${searchParam.content_type}&keyword=${searchParam.keyword}&creator_name=${searchParam.creator_name}&is_invited=${searchParam.is_invited}&duration=${searchParam.duration}&sort_key=${searchParam.sort_key}&sort_order=${searchParam.sort_order}&page=${page.currentPage}&limit=${page.limit}`,
            await checkTokenExpire(),
        );

        return request.data;
    };

    const handleSearchSpaceList = async (paramSearch, paramPage) => {
        let pageOption = paramPage;
        if (document.body.clientHeight <= 820) {
            pageOption = {
                ...paramPage,
                limit: 7,
            }
        }
        let spacesData = await fetchList(paramSearch, pageOption);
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
        } else {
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
        handleSearchSpaceList(searchParam, result);
        setPageParam(result);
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

    const handleOpenCreateSpaceClick = async () => {
        await dispatch(await fetchCurrentUserData());
        setIsCreateSpace(true);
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

    const handleChangePrivacyOption = element => {
        let searchOption = searchParam;
        searchOption = {
            ...searchOption,
            privacy_level: element.name ? element.name.toUpperCase() : null,
        };
        handleSearchSpaceList(searchOption, initParam.pageParam);
    };

    //add a compoenent that opens external link, the component should be located at the bottom right corner of the screen
    
    const LLMButton = () => {
        const llmStyle = {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: '9999',
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            border: '1px solid #d3d3d3',
            backgroundImage: `url(${LLMIcon})`,
            backgroundSize: 'contain',
            backgroundColor: 'transparent',
            boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.3)',
            cursor: 'pointer',
            display: isOpenLLM ? 'none' : 'block',
        };

        return (
            <button
                style={llmStyle}
                onClick={handleLLMOpen}
            ></button>
        );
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
                    <label className="LargeTitle Title">Space</label>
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
                <div className="SpacesHeaderBottom">
                    <BaseSelectBox
                        title="Privacy level"
                        item={privacyLevel}
                        isRefresh={isRefresh}
                        onChange={handleChangePrivacyOption}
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
                        currentUser={current_user.data.id}
                        onClose={handleCloseClickSpace}
                    />
                )}
                {privacy_level && privacy_level.length > 0 && (
                    <CreateModal
                        isOpen={isCreateSpace}
                        onCreate={handleCreateSpaceClick}
                        onClose={handleCloseCreateSpaceClick}
                    />
                )}
            </div>
            <LLMButton></LLMButton>
            <ExternalLink 
                src={'https://sdk.alli.ai/latest/popup.html?campaign_token=Dq0hvOVkOYQv6z4A8BJLbQSkf6gd6gL0I2yZdNBjMsGYadSBuG99IFQuBWlljouAjTiQghAPpuQC5XSNXaDKVTudSep%2B9t0uEDgh80ixwO9%2BTBK2mHzUcPiiCKoVcAnSL0zsv1VqvGKWBfbdQOJYIR-H0UnjQdl%2BCYOe7DlwN50%3D'} 
                isDisplay={isOpenLLM}
                setIsOpenLLM={setIsOpenLLM}
                > 
            </ExternalLink>
        </div>
    );
};

export default Spaces;
