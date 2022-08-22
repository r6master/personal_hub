import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { resetSpaceList } from '../../../../actions';
import LobbyCard from './LobbyCard';
import InfoModal from './InfoModal';
import CreateModal from './CreateModal';
import Notification from '../../../Common/ETC/Notification';
import Pagination from '../../../Common/ETC/Pagination';
import LobbyTable from './LobbyTable';
import SearchBox from '../../../Common/ETC/SearchBox';
import Refresh from '../../../Common/Icon/Refresh';
import ThickPlus from '../../../Common/Icon/ThickPlus';
import ButtonBaseFrames from '../../../Common/Button/BaseFrame';
import PlusIcon from '../../../Common/Icon/Plus';
import '../../Style/Spaces.css';

const Spaces = props => {
    const {
        onLoad,
        page,
        onChangePage,
        onRefresh,
        isRefreshing,
        searchKeyword,
        onChangeKeyword,
        onSearch,
        detailSearchComponent,
        isDetailSearchWindow,
        onDetailSearchCancel,
        onFetchList,
    } = props;
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const current_user = useSelector(state => state.current_user);
    const [selectedRow, setSelectedRow] = useState('');
    const [isTableView, setIsTableView] = useState(true);
    const [isSpaceInfo, setIsSpaceInfo] = useState(false);
    const [isCreateSpace, setIsCreateSpace] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        return () => {
            // dispatch(resetSpaceList());
            onChangePage(0);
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
                    onRefresh={() => onChangePage(0)}
                />,
            );
        }
        return result;
    };

    const handleRowClick = (e, data) => {
        if (selectedRow === data.id) return;
        setSelectedRow(data.id);
    };

    const handleOpenClickSpace = () => {
        setIsSpaceInfo(true);
    };

    const handleCloseClickSpace = () => {
        setIsSpaceInfo(false);
        setSelectedRow('');
    };

    const handleOpenCreateSpaceClick = () => {
        setIsCreateSpace(true);
    };

    const handleCreateSpaceClick = () => {
        setIsCreateSpace(false);
        onFetchList();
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
        onChangeKeyword(value);
        setIsTyping(true);
    };

    const handleResetKeyword = () => {
        onChangeKeyword('');
        setIsTyping(false);
    };

    return (
        <div className="SpacesMainLayout">
            <div className="SpacesLayout">
                <div className="SpacesHeader">
                    <div className="TitleLayout">
                        <label className="Title1 ">Spaces</label>
                        <div className="TitleLayoutBtns">
                            <button onClick={onRefresh} className="RefreshButton">
                                <Refresh color={isRefreshing ? '#3E7BFA' : null} />
                            </button>

                            <ButtonBaseFrames
                                title="New Space"
                                width="140px"
                                height="48px"
                                baseColor="#3E7BFA"
                                fontColor="white"
                                icon={<ThickPlus color="#fff" size="16" />}
                                onClick={handleOpenCreateSpaceClick}
                            />
                        </div>
                    </div>
                    <div className="SpacesHeaderBottom">
                        <SearchBox
                            width="17rem"
                            height="2.5rem"
                            searchType="Search"
                            onKeyPress={onSearch}
                            keyword={searchKeyword}
                            onChangeKeyword={handleChangeKeyword}
                            onDetailSearchCancel={onDetailSearchCancel}
                            isTyping={isTyping}
                            onResetKeyword={handleResetKeyword}
                            // onDetailSearchClick={null}
                            // isDetailSearchOption={true}
                            // detailSearchComponent={detailSearchComponent}
                            // isDetailSearchWindow={isDetailSearchWindow}
                        />
                        {/* <TableViewOptionButton isTableView={isTableView} onClick={handleViewMode} /> */}
                    </div>
                </div>

                {spaces.length !== 0 &&
                    (isTableView ? (
                        <div className="TableLayout">
                            <LobbyTable
                                onRowClick={handleRowClick}
                                selectedRow={selectedRow}
                                onOpenSpace={handleOpenClickSpace}
                                onRefresh={() => onChangePage(0)}
                            />
                            {page.totalPage > 0 && (
                                <Pagination page={page} onChangePage={onChangePage} />
                            )}
                        </div>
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
                            {page.totalPage > 0 && (
                                <Pagination page={page} onChangePage={onChangePage} />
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
                        onLoad={onLoad}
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
