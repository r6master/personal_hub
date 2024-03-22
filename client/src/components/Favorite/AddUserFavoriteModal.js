import React from 'react';
import BaseModalFrame from '../Common/Modal/BaseModalFrame';
import styles from './Favorite.module.css'
import axios from 'axios';
import { checkTokenExpire } from '../../utils/auth';

import UserInfoBox from '../Common/ETC/UserInfoBox';
import Cross from '../Common/Button/Cross';
import useDisplay from '../../utils/CustomHooks/useDisplay';

function AddUserFavoriteModal({isModalOpen, onClose, onAddUser}) {
    const MAX_SEARCH_LIMIT = 5;
    const { display } = useDisplay();
    // const dispatch = useDispatch()

    const [keyword, setKeyword] = React.useState('');
    const [searchedUsers, setSearchedUsers] = React.useState([]);
    const [selectedUsers, setSelectedUsers] = React.useState([]);
    const [isPrintWarning, setIsPrintWaring] = React.useState(false)

    const handleKeywordChange = async e => {
        if(e.target.value === ''){
            setKeyword('');
            setSearchedUsers([]);
            return
        }
        setIsPrintWaring(false)
        setKeyword(e.target.value);
        const request = await axios.get(
            `/api/favorite_users_assignable?keyword=${e.target.value}&limit=${MAX_SEARCH_LIMIT}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;

        if (is_success) {
            setSearchedUsers(result.users);
         
        } else {
            console.error(request.data.message);
        }
    };

    const handleUserClick = user => {
        if (selectedUsers.find(member => member.id === user.id)) return;
        setSelectedUsers([...selectedUsers, user]);
        setSearchedUsers([]);
        setKeyword('');
    };

    const removeUser = (userId) => {
        setSelectedUsers(prevState => {
          return  prevState.filter((user)=>{
                return  user.id !== userId
            })
        })
    }

    const renderUserInfo = (user, removeButton) => {
        return (
            <div
                className={styles.SearchedUserRow}
                key={user.id}
                onClick={() => handleUserClick(user)}
            >
                <UserInfoBox user={user}/>
                {removeButton ? (
                    <div className={styles.RemoveButton}>
                        <Cross onClick={()=>removeUser(user.id)}/>
                    </div>
                ) : null}
            </div>
        );
    };

    const handleAddUsers = async() => {
        if(selectedUsers.length === 0){
            setIsPrintWaring(true)
            return
        }
        const userIDs = selectedUsers.map(user => {
            return user.id
        })
        
        const formData = {
            user_id: userIDs,
        }

        const request = await axios.post('/api/favorite_user', formData, await checkTokenExpire());

        const {is_success} = request.data

        if(is_success){ 
            onAddUser(true)
       onClose()
        }
    }

    const addUserFavoriteContent =    (
        <div className={styles.UserModal}>
        <div>
            <input
                className={styles.UserSearchInput}
                placeholder={'Search for users'}
                value={keyword}
                // onKeyUp={e => handleKeyUp(e)}
                onChange={e => {
                    handleKeywordChange(e);
  
                }}
            />
            {isPrintWarning ? <div className={styles.MessageBar}>
                <span>You need to select at least one user to proceed</span>
            </div> : null}
            {searchedUsers.length > 0 ? (
                <div className={styles.SearchResultBox}>
                    {/* render searched users info */}
                    {searchedUsers.map(user => {
                        return renderUserInfo(user);
                    })}
                </div>
            ) : null}
        </div>
        <div className={styles.SelectResultBox}>
            {/* render selected members info with remove button*/}
            {selectedUsers.map(user => {
                const isRemoveButton = true;
                return renderUserInfo(user, isRemoveButton);
            })}
        </div>
    </div>
    )

    const addGroupAction =  
            (<div className={styles.AddGroupAction}>
        <span className='SmallTitle'>{`${selectedUsers.length} users`}</span>
        <div className={styles.FavoriteModalButton} onClick={handleAddUsers} style={{backgroundColor:'#3e7bfa'}}>
            <label className='AvartarTitle'>{'Add'}</label>
        </div>
    </div>)


    return (
        <BaseModalFrame 
            title={'Add User'}
            isOpen={isModalOpen}
            contents={addUserFavoriteContent}
            action={addGroupAction}
            width={display === 'mobile' ? '100%' : '500px'}
            height={500}
            onClose={onClose}
        />
    );
}

export default AddUserFavoriteModal;