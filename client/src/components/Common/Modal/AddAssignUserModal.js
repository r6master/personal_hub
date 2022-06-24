import * as React from 'react';
import SearchFrameModal from './SearchFrame';
import { Avatar } from '@mui/material';
import { randomColor } from '../../../utils/randomValue';
import '../Style/Common.css';

const AddAssignUserModal = props => {
    const { isOpen, onClick, onClose, onFetchList, searchParam } = props;
    const [searchList, setSearchList] = React.useState([]);
    const [keyword, setKeyword] = React.useState('');
    const [addUser, setAddUser] = React.useState({});

    React.useEffect(() => {
        if (!isOpen) setAddUser({});
    }, [isOpen]);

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

        let spacesData = await onFetchList(searchOption);
        const { is_success, result } = spacesData;
        setAddUser(result.users[0]);
        if (is_success) {
            result.users.map(element => {
                resultSearchList.push(
                    <button className="SearchList" onClick={() => handleAddAssignUser(element)}>
                        {renderAvatar(element)}
                        <div className="SearchTitle UserSearchTitle">
                            <label className="Body16">
                                {element.first_name + ' ' + element.last_name}
                            </label>
                            <label className="Body14">{element.email}</label>
                        </div>
                    </button>,
                );
            });
        }
        setSearchList(resultSearchList);
    };

    return (
        <>
            <SearchFrameModal
                isOpen={isOpen}
                title="Assign User"
                searchType="User"
                onKeyPress={handleOnPressAddAssignUser}
                onSearchList={handleSearchList}
                searchList={searchList}
                keyword={keyword}
                onChangeKeyword={handleChangeKeyword}
                onClick={() => onClick(addUser ? addUser.id : null)}
                onClose={onClose}
            />
        </>
    );
};

export default AddAssignUserModal;
