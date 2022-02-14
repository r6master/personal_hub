import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SearchBox from './SearchBox';
import '../Style/Lobby.css';
import CreateSpaceButton from './CreateSpaceButton';
import LobbyCard from './LobbyCard';
import { addSpaceListData, resetSpaceList } from '../../../actions';
import useFetch from '../../../utils/CustomHooks/useFetch';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import InfoModal from './InfoModal';
import CreateModal from './CreateModal';

import { IconButton, Stack } from '@mui/material';
import BaseFrame from '../../Common/Modal/BaseFrame';
import Filter from '../../Common/Button/Filter';
import DetailSearchModal from './DetailSearchModal';

const Lobby = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const current_user = useSelector(state => state.current_user);
    const [isSpaceInfo, setIsSpaceInfo] = useState(false);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [isModalVisible, setIsModalVisible] = useState(false);

    //infinite scroll
    const [page, setPage] = useState(0);
    const [query, setQuery] = useState({
        content_type: null,
        keyword: null,
        creator_name: null,
        is_public: null,
        sort_key: null,
        sort_order: null,
        limit: 10,
    });
    const loader = useRef(null);

    const fetchList = async (objParam, page) => {
        const request = await axios.get(
            `/api/spaces?content_type=${objParam.content_type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&is_public=${objParam.is_public}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setTotalCount(result.total_count);
            dispatch(addSpaceListData(result.spaces));
        }
        return is_success;
    };

    const { loading, error } = useFetch(query, page, fetchList);

    const handleObserver = useCallback((entries, observer) => {
        const target = entries[0];
        if (target.isIntersecting) {
            setPage(prev => prev + 1);
            observer.observe(target.target);
        }
    }, []);

    useEffect(() => {
        let observer;
        let options = {
            root: null,
            rootMargin: '10px',
            threshold: 1.0,
        };
        if (loader.current) {
            observer = new IntersectionObserver(handleObserver, options);
            observer.observe(loader.current);
        }
        return () => observer && observer.disconnect();
    }, [loader]);

    useEffect(() => {
        return () => {
            handleRefreshClick();
        };
    }, []);

    const rendering = () => {
        if (spaces.spaces.length === 0) return;

        const result = [];
        for (let i = 0; i < spaces.spaces.length; i++) {
            if (i === 0) {
                result.push(<CreateSpaceButton onClick={handleOpenCreateSpaceClick} />);
            }

            result.push(<LobbyCard space={spaces.spaces[i]} onClick={handleOpenClickSpace} />);
        }
        return result;
    };

    const handleOpenClickSpace = () => {
        setIsSpaceInfo(true);
    };

    const handleCloseClickSpace = () => {
        setIsSpaceInfo(false);
    };

    const handleSortClick = async sort_order => {
        await dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            sort_key: 'title',
            sort_order: sort_order,
        });
    };

    const handleRefreshClick = () => {
        dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            content_type: null,
            keyword: null,
            creator_name: null,
            is_public: null,
            sort_key: null,
            sort_order: null,
            limit: 10,
        });
    };

    const handleOpenCreateSpaceClick = () => {
        setIsCreateSpace(true);
    };

    const handleCreateSpaceClick = () => {
        setQuery({
            content_type: null,
            keyword: null,
            creator_name: null,
            is_public: null,
            sort_key: null,
            sort_order: null,
            limit: 10,
        });
        handleRefreshClick();
        setIsCreateSpace(false);
    };

    const handleCloseCreateSpaceClick = () => {
        setIsCreateSpace(false);
    };

    const handleKeywordSearch = async keyword => {
        await dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            keyword: keyword,
        });
    };

    // const openDetailSearchModal = () => {
    //     setIsModalVisible(true);
    // };

    // const closeopenDetailSearchModal = () => {
    //     setIsModalVisible(false);
    // };

    const handleDetailSearchVisibility = () => {
        setIsModalVisible(!isModalVisible);
    };

    const handleDetailSearchSubmit = async options => {
        await dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            keyword: options.keyword,
            is_public: options.isPublic,
            content_type: options.contentType,
            // duration: options.duration,
        });
    };

    // const modalTitle = (
    //     <Stack flexDirection={'row'} alignItems={'center'}>
    //         <div className="FilterIcon">
    //             <Filter size={26} color={'#3E7BFA'} />
    //             <span>Detail Search</span>
    //         </div>
    //         <IconButton onClick={closeopenDetailSearchModal}>
    //             <Cross />
    //         </IconButton>
    //     </Stack>
    // );

    // // const renderButton = (
    // //     <article>
    // //         <ButtonBaseFrame
    // //             title="Search"
    // //             loadingPosition="start"
    // //             isLoading={false}
    // //             isOutlined={true}
    // //         />
    // //     </article>
    // // );

    return (
        <div className="MainLayout">
            <div className="NotificationLayout">
                <div className="TitleLayout">
                    <label className="Title">Notifications</label>
                    <label className="SubTitle">지노버스에서 일어나는 다양한 알림과 소식.</label>
                </div>
            </div>
            <div className="SpacesLayout">
                <div className="TitleLayout">
                    <label className="Title">Spaces</label>
                    <label className="SubTitle">
                        메타버스 공간에서 다양한 유저와 함께 컨텐츠를 공유할 수 있는 공간.
                    </label>
                    <div className="Search">
                        <SearchBox
                            onSortClick={handleSortClick}
                            onRefreshClick={handleRefreshClick}
                            onKeyPress={handleKeywordSearch}
                            onDetailSearchClick={handleDetailSearchVisibility}
                        />
                    </div>
                </div>
                {spaces.length !== 0 && (
                    <div className="ContentLayout">
                        {rendering()}
                        <div style={{ height: '10px' }} ref={loader} />
                    </div>
                )}
                {spaces.space !== null && (
                    <InfoModal
                        isOpen={isSpaceInfo}
                        space={spaces.space}
                        currentUser={current_user.data.id}
                        onClose={handleCloseClickSpace}
                    />
                )}
                <CreateModal
                    isOpen={isCreateSpace}
                    user={current_user.data}
                    onCreate={handleCreateSpaceClick}
                    onClose={handleCloseCreateSpaceClick}
                />
                {/* <div className="DetailSearch">
                </div> */}
                <DetailSearchModal
                    onDetailSearchSubmit={handleDetailSearchSubmit}
                    isOpen={isModalVisible}
                    onClose={handleDetailSearchVisibility}
                />
            </div>
        </div>
    );
};

export default Lobby;
