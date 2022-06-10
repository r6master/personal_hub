import React, { useState, useEffect } from 'react';
import '../Style/Spaces.css';
import Spaces from '../Spaces/Spaces';
import TopMenu from './TopMenu';
import PageLoading from '../../Common/ETC/PageLoading';
import * as types from '../Spaces/type';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import { useDispatch, useSelector } from 'react-redux';
import { addSpaceListData, resetSpaceList } from '../../../actions';

const Lobby = () => {
    const dispatch = useDispatch();
    const [activateMenu, setActivateMenu] = useState(types.menu[0].type);
    const [isLoading, setIsLoading] = useState(false);
    const [pageParam, setPageParam] = useState({
        limit: 8,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });
    const [searchParam, setSearchParam] = useState({
        content_type: null,
        keyword: null,
        creator_name: null,
        company_name: null,
        privacy_level: null,
        duration: null,
        sort_key: 'time_create',
        sort_order: 'DESC',
        is_invited: null,
    });

    useEffect(() => {
        fetchList(searchParam, pageParam);
    }, []);

    const fetchList = async (searchParam, page) => {
        const request = await axios.get(
            `/api/spaces?content_type=${searchParam.content_type}&keyword=${searchParam.keyword}&creator_name=${searchParam.creator_name}&is_invited=${searchParam.is_invited}&duration=${searchParam.duration}&sort_key=${searchParam.sort_key}&sort_order=${searchParam.sort_order}&page=${page.currentPage}&limit=${page.limit}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / result.limit),
                currentPage: parseInt(result.page)
            });
            dispatch(addSpaceListData(result.spaces));
        }
        return is_success;
    };

    const handleMainSearch = () => {};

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
        }
        dispatch(resetSpaceList());
        fetchList(searchParam, result);
        setPageParam(result);
    };

    return (
        <>
            <div className="LobbyMainLayout">
                <div className="LobbyLayout">
                    <TopMenu
                        menu={types.menu}
                        onClick={handleMenuClick}
                        activateMenu={activateMenu}
                        page={pageParam}
                    />
                    <div className="dataLayout">
                        {activateMenu === types.menu[0].type && (
                            <Spaces
                                onLoad={handlePageLoad}
                                page={pageParam}
                                onChangePage={handleChangePage}
                            />
                        )}
                    </div>
                </div>
            </div>
            {isLoading && <PageLoading />}
        </>
    );
};

export default Lobby;
