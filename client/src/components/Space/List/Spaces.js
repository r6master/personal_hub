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
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import PlusIcon from '../../Common/Icon/Plus';
import '../Style/Spaces.css';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { fetchPrivacyLevelData } from '../../../actions';
import * as logger from '../../../utils/logger';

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
const dateLevelCombo = [{type: '123', name: 'Today', filter: 'date',}, {type: '567', name: 'Last 1 Week', filter: 'date'}, {type: '690797', name: 'Last 6 Month', filter: 'date'}];
const customerLevel = [{id: '1', level : 'Samsung', description: 'samsung123', sequence: 1}, {id: '2', level: 'Wonik', description: 'wonwik 1234', sequence: 2}]
const machineLevel = [{id: '3', level : 'Gemini', description: 'Gemini2345', sequence: 1}, {id: '4', level: 'Hyeta', description: 'Hyeta 34556', sequence: 2}]
const isCustom = true;
// end tmp data

const Spaces = props => {
    const { setIsRefresh, isRefresh } = props;
    const dispatch = useDispatch();
    const [spaces, setSpaces] = useState([]);
    const [space, setSpace] = useState(null);
    const [keyword, setKeyword] = useState('');
    const current_user = useSelector(state => state.current_user);
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const [privacyLevelCombo, setPrivacyLevelCombo] = React.useState([]);
    const [selectedRow, setSelectedRow] = useState('');
    const [isTableView, setIsTableView] = useState(true);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [pageParam, setPageParam] = useState(initParam.pageParam);
    const [searchParam, setSearchParam] = useState(initParam.searchParam);
    const [isDetail, setIsDetail] = useState(false);
    const [customerLevelCombo, setCustomerLevelCombo] = React.useState([]);
    const [machineLevelCombo, setMachineLevelCombo] = React.useState([]);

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

        logger.tta(`TC4 ${current_user.data.id} accessed zinnoSPACE`);

        return () => {
            handleChangePage(0);
            setKeyword('');
        };
    }, []);

    React.useEffect(() => {
        if (privacyLevel.length > 0) {
            let result = [];
            let publicId = privacyLevel.find(element => element.level === 'PUBLIC');
            let companyId = privacyLevel.find(element => element.level === 'COMPANY');
            result.push({
                type: publicId,
                name: 'public',
            });
            result.push({
                type: companyId,
                name: 'company',
            });
            setPrivacyLevelCombo(result);
        }
    }, [privacyLevel]);

    React.useEffect(() => {
        if (customerLevel.length > 0) {
            let result = [];
            customerLevel.map(element => {
                result.push({
                    type: element.id,
                    name: element.level.toLowerCase(),
                    description: element.description,
                    filter: 'customer',
                })
            });
            setCustomerLevelCombo(result);
        }
    }, [customerLevel])

    React.useEffect(() => {
        if (machineLevel.length > 0) {
            let result = [];
            machineLevel.map(element => {
                result.push({
                    type: element.id,
                    name: element.level.toLowerCase(),
                    description: element.description,
                    filter: 'machine',
                })
            });
            setMachineLevelCombo(result);
        }
    }, [machineLevel])

    useEffect(() => {
        if (!isRefresh) return;
        handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
        setIsRefresh(false);
        setKeyword('');
    }, [isRefresh]);

    const fetchList = async (searchParam, page) => {
        const request = await axios.get(
            `/api/spaces?privacy_level=${searchParam.privacy_level}&company_name=${searchParam.company_name}&content_type=${searchParam.content_type}&keyword=${searchParam.keyword}&creator_name=${searchParam.creator_name}&is_invited=${searchParam.is_invited}&duration=${searchParam.duration}&sort_key=${searchParam.sort_key}&sort_order=${searchParam.sort_order}&page=${page.currentPage}&limit=${page.limit}`,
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

            logger.tta(`TC4 ${current_user.data.id} rendered space list`);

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

    const handleChangeFilterOption = element => {
        if (Object.keys(element).length === 0) {
            handleSearchSpaceList(initParam.searchParam, initParam.pageParam);
            return
        }
        switch (element.filter) {
            case 'date' :
                console.log(element.name)
                let time = null;
                if (element.name === 'Today') time = 24 * 60;
                else if (element.name === 'Last 1 Week') time = 7 * 24 * 60;
                else if (element.name === 'Last 6 month') time = 24 * 7 * 24 * 60;
                let searchOption = searchParam;
                searchOption = {
                    ...searchOption,
                    duration: time
                }
                handleSearchSpaceList(searchOption, initParam.pageParam);
                return
            case 'customer' :
                console.log(element.name)
                return
            case 'machine' :
                console.log(element.name)
                return
        }
    }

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
                    {isCustom ? (
                        <div className="SpaceFilterContainer">
                            <BaseSelectBox
                                title="Date"
                                item={dateLevelCombo}
                                isRefresh={isRefresh}
                                onChange={handleChangeFilterOption}
                            />
                            <BaseSelectBox
                                title="Customer"
                                item={customerLevelCombo}
                                isRefresh={isRefresh}
                                onChange={handleChangeFilterOption}
                            />
                            <BaseSelectBox
                                title="Machine"
                                item={machineLevelCombo}
                                isRefresh={isRefresh}
                                onChange={handleChangeFilterOption}
                            />
                        </div>
                    ) : (
                        <BaseSelectBox
                            title="Privacy level"
                            item={privacyLevelCombo}
                            isRefresh={isRefresh}
                            onChange={handleChangePrivacyOption}
                        />
                    )}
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
                <CreateModal
                    isOpen={isCreateSpace}
                    onCreate={handleCreateSpaceClick}
                    onClose={handleCloseCreateSpaceClick}
                />
            </div>
        </div>
    );
};

export default Spaces;
