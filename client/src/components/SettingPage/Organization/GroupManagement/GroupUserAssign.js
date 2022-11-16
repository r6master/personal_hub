import axios from 'axios';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addUserToGroup, fetchGroupUserData } from '../../../../actions';
import { checkTokenExpire } from '../../../../utils/auth';
import Notification from '../../../Common/ETC/Notification';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import SearchFrame from '../../../Common/Modal/SearchFrame';
import { authorizeRequest } from '../../../utils/token';

function GroupUserAssign(props) {
    const { isOpen, companyID, onClose } = props;

    const dispatch = useDispatch();

    const groupID = useSelector(state => state.groups.selected_group_item);

    const [searchList, setSearchList] = React.useState([]);
    const [keyword, setKeyword] = React.useState('');
    const [addUser, setAddUser] = React.useState({});
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [searchParam] = React.useState({
        company_id: companyID,
        keyword: '',
        limit: 10,
    });
    React.useEffect(() => {
        if (!isOpen) setAddUser({});
    }, [isOpen]);

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleAddAssignUser = user => {
        setKeyword(user.email);
        setAddUser(user);
        setSearchList([]);
    };

    const handleOnPressAddAssignUser = () => {
        setKeyword(addUser.email);
        setSearchList([]);
    };

    const handleSearchList = async value => {
        setKeyword(value);
        setSearchList([]);
        if (value === '') return;

        let searchOption = searchParam;
        let resultSearchList = [];
        searchOption = {
            ...searchOption,
            keyword: value,
        };

        let spacesData = await fetchAssignableUserList(searchOption);
        const { is_success, result } = spacesData;
        setAddUser(result.users[0]);
        if (is_success) {
            result.users.map(element => {
                resultSearchList.push(
                    <button className="SearchList" onClick={() => handleAddAssignUser(element)}>
                        <UserAvatar user={element} />
                        <div className="SearchTitle UserSearchTitle">
                            <div className="UserName SmallTitle">
                                {element.first_name + ' ' + element.last_name}
                            </div>
                            <div className="Email Caption2">{element.email}</div>
                        </div>
                    </button>,
                );
            });
        }
        setSearchList(resultSearchList);
    };

    const fetchAssignableUserList = async searchParam => {
        const request = await axios.get(
            `/api/company_user?company_id=${searchParam.company_id}&keyword=${searchParam.keyword}&limit=${searchParam.limit}`,
            await checkTokenExpire(),
        );

        return request.data;
    };

    const handleAddUser = async email => {
        const formData = {
            email: email,
            group_id: groupID,
        };
        const request = await axios.post('/api/user_group', formData, authorizeRequest());
        const { is_success, users, message } = request.data;

        if (is_success) {
            dispatch(addUserToGroup(users));
            dispatch(fetchGroupUserData(groupID));
            setNotification({
                open: true,
                message: 'Success! User assigned to the group',
                type: 'success',
            });
        } else {
            setNotification({
                open: true,
                message,
                type: 'warning',
            });
        }

        onClose();
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };
    return (
        <>
            <SearchFrame
                isOpen={isOpen}
                title="Assign User"
                searchType="User"
                onKeyPress={handleOnPressAddAssignUser}
                onSearchList={handleSearchList}
                searchList={searchList}
                keyword={keyword}
                onChangeKeyword={handleChangeKeyword}
                onClick={() => handleAddUser(addUser ? addUser.email : null)}
                onClose={onClose}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
}

export default GroupUserAssign;
