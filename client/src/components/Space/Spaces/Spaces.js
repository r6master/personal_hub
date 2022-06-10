import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SearchBox from './SearchBox';
import '../Style/Spaces.css';
import CreateSpaceButton from './CreateSpaceButton';
import LobbyCard from '../Spaces/LobbyCard';
import { addSpaceListData, resetSpaceList } from '../../../actions';
import useFetch from '../../../utils/CustomHooks/useFetch';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import InfoModal from './InfoModal';
import CreateModal from '../Spaces/CreateModal';
import * as ColorTypes from '../../Common/Style/ColorType';
import { IconButton } from '@mui/material';
import DetailSearchModal from './DetailSearchModal';
import Cross from '../../Common/Icon/Cross';
import Notifications from './Notifications';
import Notification from '../../Common/ETC/Notification';

const Spaces = props => {
    const { onLoad } = props;
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const current_user = useSelector(state => state.current_user);
    const [isSpaceInfo, setIsSpaceInfo] = useState(false);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [inviteCount, setInviteCount] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isFilter, setIsFilter] = useState(false);
    const [isInviteFilter, setIsInviteFilter] = useState(false);

    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    //infinite scroll
    const [page, setPage] = useState(0);
    const [query, setQuery] = useState({
        content_type: null,
        keyword: null,
        creator_name: null,
        is_public: null,
        duration: null,
        sort_key: 'time_create',
        sort_order: 'DESC',
        is_invited: null,
        limit: 10,
    });

    const searchOptions = {
        content_type: query.content_type,
        duration: query.duration,
        creator_name: query.creator_name,
    };

    const loader = useRef(null);

    const fetchList = async (objParam, page) => {
        const request = await axios.get(
            `/api/spaces?content_type=${objParam.content_type}&keyword=${objParam.keyword}&creator_name=${objParam.creator_name}&is_public=${objParam.is_public}&is_invited=${objParam.is_invited}&duration=${objParam.duration}&sort_key=${objParam.sort_key}&sort_order=${objParam.sort_order}&page=${page}&limit=${objParam.limit}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setInviteCount(result.invite_count);
            setTotalCount(result.total_count);
            dispatch(addSpaceListData(result.spaces));
        }
        return is_success;
    };

    useFetch(query, page, fetchList);
    // const { loading, error } = useFetch(query, page, fetchList);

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

    const renderCard = () => {
        if (spaces.spaces.length === 0) return;

        const result = [];
        for (let i = 0; i < spaces.spaces.length; i++) {
            result.push(
                <LobbyCard
                    key={spaces.spaces[i].id}
                    space={spaces.spaces[i]}
                    isInvited={spaces.spaces[i].is_invited}
                    onClick={handleOpenClickSpace}
                    onRefresh={handleRefreshClick}
                />,
            );
        }
        return result;
    };

    const handleOpenClickSpace = () => {
        setIsSpaceInfo(true);
    };

    const handleCloseClickSpace = () => {
        setIsSpaceInfo(false);
    };

    const handleSortClick = sort_order => {
        dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            sort_order: sort_order,
        });
    };

    const handleFilterOpenClick = isOpenFilter => {
        setIsFilter(isOpenFilter);
    };

    const handleFilterClick = (isOpenFilter, sortKey, sortOrder) => {
        dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            sort_key: sortKey,
            sort_order: sortOrder,
        });
        setIsFilter(isOpenFilter);
    };

    const handleFilterInviteClick = isOpenFilter => {
        dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            is_invited: isOpenFilter,
        });
        setIsInviteFilter(isOpenFilter);
    };

    const handleRefreshClick = () => {
        dispatch(resetSpaceList());
        setIsInviteFilter(false);
        setPage(0);
        setQuery({
            content_type: null,
            keyword: null,
            creator_name: null,
            is_public: null,
            duration: null,
            sort_key: null,
            sort_order: null,
            is_invited: null,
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
            duration: null,
            sort_key: null,
            sort_order: null,
            is_invited: null,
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

    const handleDetailSearchVisibility = () => {
        setIsModalVisible(!isModalVisible);
    };

    const handleDetailSearchSubmit = options => {
        const { contentType, keyword, creatorName, isPublic, duration } = options;
        dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            keyword,
            creator_name: creatorName,
            is_public: isPublic === false ? null : isPublic,
            content_type: contentType,
            duration: duration,
        });
    };

    const createSearchOptionText = (option, value) => {
        if (option === 'content_type') {
            switch (value) {
                case 'pdf':
                    return 'PDF';
                case 'image':
                    return 'Image';
                case 'model':
                    return '3D Model';
                case 'video':
                    return 'Video';
                default:
                    break;
            }
        } else if (option === 'duration')
            switch (value) {
                case '30':
                    return '30 Minutes';
                case '60':
                    return '1 Hour';
                case '180':
                    return '3 Hours';
                case '360':
                    return '6 Hours';
                default:
                    break;
            }
        else if (option === 'creator_name') {
            return `@${value}`;
        }
    };

    const handleDeleteSearchOption = async key => {
        await dispatch(resetSpaceList());
        setPage(0);
        setQuery({
            ...query,
            [key]: null,
        });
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

    return (
        <div className="SpacesMainLayout">
            <Notifications />
            <div className="SpacesLayout">
                <div className="TitleLayout">
                    <label className="H4">Spaces</label>
                    <label className="Small SubTitle">
                        메타버스 공간에서 다양한 유저와 함께 컨텐츠를 공유할 수 있는 공간.
                    </label>
                    <div className="Search">
                        <SearchBox
                            onSortClick={handleSortClick}
                            onFilterOpenClick={handleFilterOpenClick}
                            onRefreshClick={handleRefreshClick}
                            onKeyPress={handleKeywordSearch}
                            onFilterClick={handleFilterClick}
                            onFilterInviteClick={handleFilterInviteClick}
                            isOpenFilter={isFilter}
                            isInviteFilter={isInviteFilter}
                            onDetailSearchClick={handleDetailSearchVisibility}
                            sortKey={query.sort_key}
                            sortOrder={query.sort_order}
                            inviteCount={inviteCount}
                        />
                    </div>
                </div>
                <div className="SearchOptionContainer">
                    {Object.entries(searchOptions).map(([option, value]) => {
                        if (value) {
                            return (
                                <span className="SearchOption" key={option}>
                                    {createSearchOptionText(option, value)}
                                    <IconButton onClick={e => handleDeleteSearchOption(option)}>
                                        <Cross size={10} iconColor={ColorTypes.GRAY} />
                                    </IconButton>
                                </span>
                            );
                        }
                    })}
                </div>
                {spaces.length !== 0 && (
                    <div className="ContentLayout">
                        <CreateSpaceButton onClick={handleOpenCreateSpaceClick} />
                        {renderCard()}
                        <div style={{ height: '10px' }} ref={loader} />
                    </div>
                )}
                {spaces.space !== null && (
                    <InfoModal
                        isOpen={isSpaceInfo}
                        space={spaces.space}
                        currentUser={current_user.data.id}
                        onClose={handleCloseClickSpace}
                        onNotificationOpen={handleNotificationOpen}
                        onLoad={onLoad}
                    />
                )}
                <CreateModal
                    isOpen={isCreateSpace}
                    // user={current_user.data}
                    onCreate={handleCreateSpaceClick}
                    onClose={handleCloseCreateSpaceClick}
                />
                <DetailSearchModal
                    onDetailSearchSubmit={handleDetailSearchSubmit}
                    isOpen={isModalVisible}
                    onClose={handleDetailSearchVisibility}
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
