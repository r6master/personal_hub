import React from 'react';
import TableLayout from '../Common/ETC/TableLayout';
import { TABLE_COLUMNS } from './constants';
import axios from 'axios';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import MoreOptionDropDown from '../Common/ETC/MoreOptionDropDown';
import UserInfoBox from '../Common/ETC/UserInfoBox';
import styles from './Favorite.module.css';
import VideoCall from '../Common/Icon/VideoCall';
import * as constants from './constants';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import Notification from '../Common/ETC/Notification';
import RequestConfirmModal from './RequestConfirmModal';

const initParam = {
    searchParam: {
        sort_key: 'first_name',
        sort_order: 'DESC',
    },
    pageParam: {
        limit: 9,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    },
};

function FavoriteTable({ searchKeyword, isReloadList, onReload, availability }) {
    const history = useHistory();
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const currentUser = useSelector(state => state.current_user.data);

    const [userList, setUserList] = React.useState(null);
    const [pageParam, setPageParam] = React.useState(initParam.pageParam);
    const [isModalOpen, setIsModalOpen] = React.useState(false)
    const [requestee, setRequestee] = React.useState()
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    const userListRef = React.useRef(null); // status filter가 show all일 때를 위한 원본 userList보존
    const privateLevelId = React.useRef(null);

    React.useEffect(() => {
        fetchFavoriteUsers();
    }, []);

    React.useState(() => {
        if (privacyLevel) {
            privateLevelId.current = privacyLevel.find(item => item.level === 'PRIVATE');
        }
    }, [privacyLevel]);

    React.useEffect(() => {
        //새로운 키워드가 입력됐을때 & 즐겨찾기 목록이 갱신됐을 때 즐겨찾기 목록을 새로 불러온다 
        if (isReloadList) {
            fetchFavoriteUsers();
            onReload(false);
        }
    }, [isReloadList]);

    React.useEffect(() => {
        if (userList) {
            setUserList(prevUserList => {
                if (availability === constants.ALL) {
                    return userListRef.current;
                }
                return userListRef.current.filter(user => user.availability === availability);
            });
        }
    }, [availability]);


    const fetchFavoriteUsers = async (
        searchOption = initParam.searchParam,
        pageOption = pageParam,
    ) => {
        const request = await axios.get(
            `/api/favorite_users?keyword=${searchKeyword}&sort_key=${searchOption.sort_key}&sort_order=${searchOption.sort_order}&page=${pageOption.currentPage}&limit=${pageOption.limit}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;

        if (is_success) {
            console.log(result);
            const totalPage = Math.ceil(result.total_count / parseInt(result.limit));
            const currentPage = parseInt(result.page);

            // if (currentPage > totalPage - 1) handleChangePage(totalPage - 1);

            setPageParam({
                limit: parseInt(result.limit),
                totalCount: result.total_count,
                totalPage: totalPage,
                currentPage: currentPage,
            });

            setUserList(result.users);
            userListRef.current = result.users;
        }
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        fetchFavoriteUsers(initParam.searchParam, result);
        setPageParam(result);
    };

    const handleRequestModalOpen = (user) => {
        setIsModalOpen(true)
        setRequestee({userName:`${user.first_name} ${user.last_name}`, email:user.email, userId:user.id})
    }

    const handleRequestModalClose = () => {
        setIsModalOpen(false)
        setRequestee(null)
    }

    const handleRequestCall = async invitingUserId => {
        const request = await axios.post(
            '/api/space',
            {
                title: `${currentUser.first_name} ${
                    currentUser.last_name
                }'s space ${new Date().toLocaleString()}`,
                description: '',
                privacy_level: privateLevelId.current,
                groups: [],
            },
            await checkTokenExpire(),
        );

        const { is_success, message, result } = request.data;

        if (is_success) {
            sendInvite(result, invitingUserId);
            history.push({
                pathname: `/space/view`,
                search: `?space_id=${result}`,
            });
        } else {
            setNotification({ open: true, message: 'Space could not be created', type: 'error' });
        }
    };

    const sendInvite = async (spaceId, invitingUserId) => {
        const request = await axios.post(
            '/api/space_invite_user',
            {
                space_id: spaceId,
                users: [{ id: invitingUserId }],
            },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            // setNotification({ open: true, message: 'Invitation sent', type: 'success' });
            console.log('invitation sent');
        }
    };

    const handleDeleteFavorite = async userId => {
        const request = await axios.delete(
            `/api/favorite_user`,
            {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { user_id: userId },
            },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;

        if (is_success) {
            fetchFavoriteUsers();
            setNotification({ open: true, message: 'User deleted from favorite', type: 'success' });
        }
    };

    const renderMoreOption = user => {
        let result = [];
        result.push({
            title: <span className="Body1">Remove</span>,
            onClick: () => handleDeleteFavorite(user.id),
        });

        return result;
    };

    const renderFavoriteTableContent = (column, user) => {
        switch (column.id) {
            case 'info':
                return <UserInfoBox user={user} />;
            case 'department':
                return (
                    <div>
                        <span className=" Body_16pt">{user.department}</span>
                    </div>
                );
            case 'status':
                return (
                    <div>
                        <span
                            className="Body_16pt"
                            style={{ color: `${constants.STATUS_COLOR(user.availability)}` }}
                        >
                            {user.availability_desc}
                        </span>
                    </div>
                );
            case 'call_button':
                return (
                    <div
                        className={styles.InviteCallButton}
                        onClick={()=>handleRequestModalOpen(user)}
                    >
                        <VideoCall />
                    </div>
                );
            case 'more_option':
                return (
                    <MoreOptionDropDown
                        onMoreOptionClick={() => {}}
                        childNodes={renderMoreOption(user)}
                    />
                );

            default:
                return;
        }
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <>
            <TableLayout
                columns={TABLE_COLUMNS}
                // selectedRow={selectedUser}
                // onRowClick={handleRowClick}
                pageParam={pageParam}
                handleChangePage={handleChangePage}
                dataSet={userList}
                renderContent={renderFavoriteTableContent}
            />

<Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        <RequestConfirmModal
            isModalOpen={isModalOpen}
            requestee={requestee}
            onRequest={handleRequestCall}
            onClose={handleRequestModalClose}
        />
        </>
    );
}

export default FavoriteTable;
