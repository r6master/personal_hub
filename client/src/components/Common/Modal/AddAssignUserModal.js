import * as React from 'react';
import SearchFrameModal from './SearchFrame';
import '../Style/Common.css';
import UserAvatar from '../../Common/ETC/UserAvatar';

const AddAssignUserModal = props => {
    const { isOpen, onClick, onClose, onFetchList, searchParam } = props;
    const [searchList, setSearchList] = React.useState([]);
    const [keyword, setKeyword] = React.useState('');
    const [addUser, setAddUser] = React.useState({});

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
        if(!addUser)return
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
