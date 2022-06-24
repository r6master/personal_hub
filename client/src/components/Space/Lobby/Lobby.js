import React, { useState, useEffect } from 'react';
import '../Style/Spaces.css';
import Spaces from '../Spaces/Spaces';
import TopMenu from './TopMenu';
import PageLoading from '../../Common/ETC/PageLoading';
import * as types from '../Spaces/type';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import { useDispatch, useSelector } from 'react-redux';
import {
    addSpaceListData,
    resetSpaceList,
    fetchPrivacyLevelData,
    resetPrivacyLevel,
    setSpaceData,
} from '../../../actions';
import PublicIcon from '@mui/icons-material/Public';
import { Avatar } from '@mui/material';
import { randomColor } from '../../../utils/randomValue';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import { useHistory } from 'react-router-dom';

const Lobby = () => {
    const dispatch = useDispatch();
    const history = useHistory();
    const privacy_level = useSelector(state => state.privacy_level);
    const [activateMenu, setActivateMenu] = useState(types.menu[0].type);
    const [isLoading, setIsLoading] = useState(false);
    const [searchList, setSearchList] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [pageParam, setPageParam] = useState({
        limit: 8,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });
    const [searchParam, setSearchParam] = useState({
        space_id: null,
        content_type: null,
        keyword: null,
        creator_name: '',
        company_name: '',
        privacy_level: null,
        duration: null,
        sort_key: 'time_create',
        sort_order: 'DESC',
        is_invited: null,
    });
    const [isDetail, setIsDetail] = useState(false);

    useEffect(() => {
        searchSpaceList(searchParam, pageParam);
        // dispatch(fetchPrivacyLevelData());
        return () => {
            setKeyword('');
            // dispatch(resetPrivacyLevel());
        };
    }, []);

    const initParam = () => {
        setSearchParam({
            content_type: null,
            keyword: null,
            creator_name: '',
            company_name: '',
            privacy_level: null,
            duration: null,
            sort_key: 'time_create',
            sort_order: 'DESC',
            is_invited: null,
        });
        setPageParam({
            limit: 8,
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
        });
    };

    const renderAvatar = user => {
        let tempAvatar = null;
        if (user.profile_url === null) {
            tempAvatar = (
                <Avatar
                    alt={user.first_name[0] + user.last_name[0]}
                    sx={{
                        width: '32px',
                        height: '32px',
                        fontSize: '12px',
                        bgcolor: randomColor(user.first_name + user.last_name),
                    }}
                >
                    {user.first_name[0].toUpperCase()}
                    {user.last_name[0].toUpperCase()}
                </Avatar>
            );
        } else {
            tempAvatar = (
                <Avatar
                    alt={user.first_name[0] + user.last_name[0]}
                    src={user.profile_url}
                    sx={{
                        width: '32px',
                        height: '32px',
                    }}
                />
            );
        }
        return tempAvatar;
    };

    const searchSpaceList = async (paramSearch, paramPage) => {
        dispatch(resetSpaceList());
        let spacesData = await fetchList(paramSearch, paramPage);
        const { is_success, result } = spacesData;
        if (is_success) {
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / result.limit),
                currentPage: parseInt(result.page),
            });
            dispatch(addSpaceListData(result.spaces));
        }
    };

    const handleSearchList = async value => {
        setKeyword(value);
        setSearchList([]);
        if (value === '') return;

        let searchOption = searchParam;
        let searchPageOption = pageParam;
        let resultSearchList = [];
        switch (activateMenu) {
            case types.MAIN_MENU_SPACE.type:
                searchOption = {
                    ...searchOption,
                    keyword: value,
                };
                searchPageOption = {
                    ...searchPageOption,
                    limit: 5,
                    currentPage: 0,
                };

                let spacesData = await fetchList(searchOption, searchPageOption);
                const { is_success, result } = spacesData;
                if (is_success) {
                    result.spaces.map(element => {
                        resultSearchList.push(
                            <button
                                className="SearchList"
                                onClick={() => handleClickSearch(element.id)}
                            >
                                <PublicIcon />
                                <div className="SearchTitle">{element.title}</div>
                                {renderAvatar(element)}
                            </button>,
                        );
                    });
                }
                break;

            case types.MAIN_MENU_CONTENT:
                break;

            case types.MAIN_MENU_COMMUNITY:
                break;
        }
        setSearchList(resultSearchList);
    };

    const fetchList = async (searchParam, page) => {
        const request = await axios.get(
            `/api/spaces?content_type=${searchParam.content_type}&keyword=${searchParam.keyword}&creator_name=${searchParam.creator_name}&is_invited=${searchParam.is_invited}&duration=${searchParam.duration}&sort_key=${searchParam.sort_key}&sort_order=${searchParam.sort_order}&page=${page.currentPage}&limit=${page.limit}`,
            authorizeRequest(),
        );
        return request.data;
    };

    const handleMenuClick = menu => {
        setActivateMenu(menu);
    };

    const handlePageLoad = () => {
        setIsLoading(prev => !prev);
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        dispatch(resetSpaceList());
        searchSpaceList(searchParam, result);
        setPageParam(result);
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleClickSearch = value => {
        dispatch(setSpaceData({}));
        handlePageLoad();
        history.push({
            pathname: `/space/view`,
            search: `?space_id=${value}`,
        });
    };

    const handleSearch = value => {
        let searchOption = searchParam;
        searchOption = {
            ...searchOption,
            keyword: value,
        };

        setSearchParam(searchOption);
        searchSpaceList(searchOption, pageParam);
        setSearchList([]);
    };

    const renderDetailSearch = () => {
        const handleChange = prop => event => {
            setSearchParam({
                ...searchParam,
                [prop]: event.target.value === '' ? null : event.target.value,
            });
        };
        return (
            <div className="SpaceDetailSearch">
                <div className="SearchGroup">
                    <label>Company</label>
                    <input
                        onChange={handleChange('company_name')}
                        value={searchParam.company_name}
                    ></input>
                </div>
                <div className="SearchGroup">
                    <label>Privacy Type</label>
                    <select
                        name="privacyType"
                        onChange={handleChange('privacy_level')}
                        value={searchParam.privacy_level}
                    >
                        <option value={null}>=== Select ===</option>
                        {Object.keys(privacy_level).map(element => {
                            return (
                                <option value={privacy_level[element]}>
                                    {element.toUpperCase()}
                                </option>
                            );
                        })}
                    </select>
                </div>
                <div className="SearchGroup">
                    <label>Host</label>
                    <input
                        onChange={handleChange('creator_name')}
                        value={searchParam.creator_name}
                    ></input>
                </div>
                <div className="SearchGroup">
                    <label>Duration</label>
                    <select
                        name="duration"
                        onChange={handleChange('duration')}
                        value={searchParam.duration}
                    >
                        <option value={null}>=== Select ===</option>
                        <option value={30}>within 30m</option>
                        <option value={60}>within 1hr</option>
                        <option value={60 * 3}>within 3hr</option>
                        <option value={60 * 6}>within 6hr</option>
                    </select>
                </div>
                <div className="ButtonGroup">
                    <div>
                        <ButtonBaseFrame
                            onClick={handleDetailSearchCancel}
                            icon={<CloseIcon />}
                            isOutlined={true}
                            isLoading={false}
                            baseColor="#656565"
                            loadingPosition="start"
                            title="Cancel"
                        />
                    </div>
                    <div>
                        <ButtonBaseFrame
                            onClick={() => handleSearch(searchParam.keyword)}
                            icon={<CheckIcon />}
                            isOutlined={true}
                            isLoading={false}
                            baseColor="#3E7BFA"
                            loadingPosition="start"
                            title="Search"
                        />
                    </div>
                </div>
            </div>
        );
    };

    const handleDetailSearchCancel = () => {
        let result = isDetail;
        if (isDetail) {
            initParam();
            result = false;
        } else {
            result = true;
        }
        setIsDetail(result);
    };

    return (
        <>
            <div className="LobbyMainLayout">
                <TopMenu
                    menu={types.menu}
                    onClick={handleMenuClick}
                    activateMenu={activateMenu}
                    page={pageParam}
                    onSearchList={handleSearchList}
                    searchList={searchList}
                    searchKeyword={keyword}
                    onChangeKeyword={handleChangeKeyword}
                    onSearch={handleSearch}
                    detailSearchComponent={renderDetailSearch()}
                    isDetailSearchWindow={isDetail}
                    onDetailSearchCancel={handleDetailSearchCancel}
                />
                <div className="MainLayout">
                    {activateMenu === types.menu[0].type && (
                        <Spaces
                            onLoad={handlePageLoad}
                            page={pageParam}
                            onChangePage={handleChangePage}
                        />
                    )}
                </div>
            </div>
            {isLoading && <PageLoading />}
        </>
    );
};

export default Lobby;
