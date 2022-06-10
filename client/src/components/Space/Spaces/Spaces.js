import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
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
import Pagination from '../../Common/ETC/Pagination';

const Spaces = props => {
    const { onLoad, page, onChangePage } = props;
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const current_user = useSelector(state => state.current_user);
    const [isSpaceInfo, setIsSpaceInfo] = useState(false);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        return () => {
            dispatch(resetSpaceList());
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
                    onRefresh={()=>onChangePage(0)}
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

    const handleOpenCreateSpaceClick = () => {
        setIsCreateSpace(true);
    };

    const handleCreateSpaceClick = () => {
        onChangePage(0);
        setIsCreateSpace(false);
    };

    const handleCloseCreateSpaceClick = () => {
        setIsCreateSpace(false);
    };

    const handleDetailSearchVisibility = () => {
        setIsModalVisible(!isModalVisible);
    };

    const handleDetailSearchSubmit = options => {
        const { contentType, keyword, creatorName, isPublic, duration } = options;
        dispatch(resetSpaceList());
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
                </div>
                <div className="SearchOptionContainer">
                    {/* {Object.entries(searchOptions).map(([option, value]) => {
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
                    })} */}
                </div>
                {spaces.length !== 0 && (
                    <div className="ContentLayout">
                        <CreateSpaceButton onClick={handleOpenCreateSpaceClick} />
                        {renderCard()}
                        <Pagination page={page} onChangePage={onChangePage}/>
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
