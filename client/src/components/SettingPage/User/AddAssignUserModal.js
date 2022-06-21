import * as React from 'react';
import SearchFrameModal from '../../Common/Modal/SearchFrame';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import { Avatar } from '@mui/material';
import { randomColor } from '../../../utils/randomValue';
import '../Style/User.css';

const AddAssignUserModal = props => {
    const { company_id, isOpen, onClick, onClose } = props;
    const [searchList, setSearchList] = React.useState([]);
    const [keyword, setKeyword] = React.useState('');
    const [addUser, setAddUser] = React.useState({});
    const [searchParam, setSearchParam] = React.useState({
        company_id: null,
        keyword: '',
        limit: 10,
    });

    React.useEffect(() => {
        setSearchParam({ ...searchParam, company_id: company_id });
    }, [company_id]);

    React.useEffect(() => {
        if (!isOpen) setAddUser({});
    }, [isOpen]);

    const fetchList = async searchParam => {
        const request = await axios.get(
            `/api/company_assignable_users?company_id=${searchParam.company_id}&keyword=${searchParam.keyword}&limit=${searchParam.limit}`,
            authorizeRequest(),
        );
        return request.data;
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

        let spacesData = await fetchList(searchOption);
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
                onClick={() => onClick(company_id, addUser ? addUser.id : null)}
                onClose={onClose}
            />
        </>
    );
};

export default AddAssignUserModal;
