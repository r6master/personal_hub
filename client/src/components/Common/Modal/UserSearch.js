import * as React from 'react';
import ModalPopup from './ModalPopup';
import UserInfoBox from '../ETC/UserInfoBox';
import Cross from '../Icon/Cross';
import '../../../zinnoSPACE.css';
import '../Common.css';
import { set } from 'date-fns';

const UserSearch = props => {
    const { title, isOpen, handleClose, handleAdd, handleFetchUsers } = props;

    const [message, setMessage] = React.useState('');
    const [keyword, setKeyword] = React.useState(null);
    const [searchedUsers, setSearchedUsers] = React.useState([]);
    const [selectedUsers, setSelectedUsers] = React.useState([]);
    const [isProcessing, setIsProcessing] = React.useState(false);

    React.useEffect(() => {
        if (keyword === null) return;

        if (keyword === '') {
            setSearchedUsers([]);
        } else {
            //API 호출
            fetchUsers();
        }

        async function fetchUsers() {
            const users = await handleFetchUsers(keyword);

            if (!users) return;
            setSearchedUsers(users);
        }
    }, [keyword]);

    React.useEffect(() => {
        const countUsers = selectedUsers.length;
        if (countUsers === 0) {
            setMessage('Select users to add');
        } else {
            setMessage(`${countUsers} users selected`);
        }
    }, [selectedUsers]);

    const handleKeywordChange = e => {
        setKeyword(e.target.value);
    };

    const handleUserClick = user => {
        if (selectedUsers.find(member => member.id === user.id)) return;
        setSelectedUsers([...selectedUsers, user]);
        setSearchedUsers([]);
        setKeyword('');
    };

    const handleRemoveUser = userId => {
        setSelectedUsers(prevState => {
            return prevState.filter(user => {
                return user.id !== userId;
            });
        });
    };

    const onAddUser = async () => {
        //필수요소 점검
        if(selectedUsers.length > 0) {
            setIsProcessing(true);
            const success = await handleAdd(selectedUsers);
            
            setIsProcessing(false);
            if(success) {
                handleClose();
            } else {
                setMessage('Failed to add managers');
            }
        } else {
            setMessage('Select users to add');
        }
    }
    

    const renderUserInfo = (user, removeButton) => {
        return (
            <div className={'FlexBoxRow'} key={user.id} onClick={() => handleUserClick(user)}>
                <UserInfoBox user={user} />
                {removeButton ? (
                    <button onClick={() => handleRemoveUser(user.id)}>
                        <Cross />
                    </button>
                ) : null}
            </div>
        );
    };

    const renderBody = (
        <div className="DetailBody">
            <div>
                <input
                    className="SearchBox"
                    placeholder="Search for users"
                    value={keyword}
                    onChange={e => {
                        handleKeywordChange(e);
                    }}
                />
                {searchedUsers.length > 0 ? (
                    <div className="SearchExpandBox">
                        {searchedUsers.map(user => {
                            return renderUserInfo(user);
                        })}
                    </div>
                ) : null}
            </div>
            <div className={'UserSelectBox'}>
                {/* render selected members info with remove button*/}
                {selectedUsers.map(user => {
                    const isRemoveButton = true;
                    return renderUserInfo(user, isRemoveButton);
                })}
            </div>
        </div>
    );

    const renderFooter = (
        <button className="LargeButton BlueFilled" disabled={isProcessing} onClick={onAddUser}>
            {isProcessing ? 'Adding' : 'Add'}
        </button>
    );

    return (
        <ModalPopup
            isOpen={isOpen}
            title={title}
            body={renderBody}
            footer={renderFooter}
            handleMessage={message}
            onClose={handleClose}
        />
    );
};

export default UserSearch;
