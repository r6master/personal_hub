import React from 'react';
import GroupModalFrame from './GroupModalFrame';
import styles from '../../../Style/GroupManagement.module.css';
import { checkTokenExpire } from '../../../../../utils/auth';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../../../../Common/ETC/UserAvatar';
import GroupManagementButton from '../GroupManagementButton';
import Cross from '../../../../Common/Button/Cross';
import { handleGroupData } from '../utils';

function AddMemberModal(props) {
    const { isModalOpen, onClose } = props;
    const MAX_SEARCH_LIMIT = 5;

    const dispatch = useDispatch()

    const currentCompany = useSelector(state=> state.companies.company);
    const groupID = useSelector(state => state.groups.selected_group_item);
    
    const [keyword, setKeyword] = React.useState('');
    const [isPrintWarning, setIsPrintWaring] = React.useState(false)
    const [searchedMembers, setSearchedMembers] = React.useState([]);
    const [selectedMembers, setSelectedMembers] = React.useState([]);
    const [companyID, setCompanyID] = React.useState(null)

    React.useEffect(()=>{
        if(currentCompany){
            setCompanyID(currentCompany)
        }
    },[currentCompany])

    const handleModalClose = () => {
        onClose();
    };

    const handleKeywordChange = async e => {
        if(e.target.value === ''){
            setKeyword('');
            setSearchedMembers([]);
            return
        }
        setIsPrintWaring(false)
        setKeyword(e.target.value);
        const request = await axios.get(
            `/api/group_assignable_users?company_id=${companyID}&group_id=${groupID}&keyword=${e.target.value}&limit=${MAX_SEARCH_LIMIT}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;

        if (is_success) {
            setSearchedMembers(result.users);
        } else {
            console.error(request.data.message);
        }
    };

    const handleMemberClick = user => {
        if (selectedMembers.find(member => member.id === user.id)) return;
        setSelectedMembers([...selectedMembers, user]);
        setSearchedMembers([]);
        setKeyword('');
    };

    const handleAddMembers = async() => {
        if(selectedMembers.length === 0){
            setIsPrintWaring(true)
            return
        }
        const memberIDs = selectedMembers.map(member => {
            return member.id
        })
        
        const formData = {
            user_ids: memberIDs,
            group_id: groupID,
        }

        const request = await axios.post('/api/group_assign_users', formData, await checkTokenExpire());

        const {is_success} = request.data

        if(is_success){
            handleGroupData(dispatch, groupID)
            handleModalClose()
        }
    }

    const removeMember = (memberID) => {
        setSelectedMembers(prevState => {
          return  prevState.filter((member)=>{
                return  member.id !== memberID
            })
        })
    }

    const renderMemberInfo = (member, removeButton) => {
 
        return (
            <div
                className={styles.SearchedMember}
                key={member.id}
                onClick={() => handleMemberClick(member)}
            >
                <div className="SearchedUserAvatar">
                    <UserAvatar
                        user={{
                            first_name: member.first_name,
                            last_name: member.last_name,
                            profile_url: member.profile_url,
                        }}
                     
                    />
                </div>
                <div className={styles.SearchedMemberIdentifier}>
                    <span
                        className="Body1"
                        style={{ color: 'black' }}
                    >{`${member.first_name} ${member.last_name}`}</span>
                    <span className="Caption1">{member.email}</span>
                </div>
                {removeButton ? (
                    <div className={styles.RemoveButton}>
                        <Cross onClick={()=>removeMember(member.id)}/>
                    </div>
                ) : null}
            </div>
        );
    };

    const renderAddMemberModal = () => {
        return (
                <div className={styles.MemberModal}>
                    <div className="MemberSearchInputBox">
                        <input
                            className={styles.UserSearchInput}
                            placeholder={'Search for members'}
                            value={keyword}
                            // onKeyUp={e => handleKeyUp(e)}
                            onChange={e => {
                                handleKeywordChange(e);
                                // handleUserSearch(e);
                            }}
                        />
                        {isPrintWarning ? <div className={styles.MessageBar}>
                            <span>You need to select at least one member to proceed</span>
                        </div> : null}
                        {searchedMembers.length > 0 ? (
                            <div className={styles.SearchResultBox}>
                                {/* render searched members info */}
                                {searchedMembers.map(member => {
                                    return renderMemberInfo(member);
                                })}
                            </div>
                        ) : null}
                    </div>
                    <div className={styles.SelectResultBox}>
                        {/* render selected members info */}
                        {selectedMembers.map(member => {
                            const isRemoveButton = true;
                            return renderMemberInfo(member, isRemoveButton);
                        })}
                    </div>
                </div>
     
        );
    };

    const renderAddGroupAction = () => {
        return    (<div className={styles.AddGroupAction}>
        <span className='SmallTitle'>{`${selectedMembers.length} members`}</span>
        <GroupManagementButton text={'Add'} onClick={handleAddMembers}/>
    </div>)
    };

    return (
        <GroupModalFrame
            title={'Add Member'}
            isOpen={isModalOpen}
            contents={renderAddMemberModal()}
            action={renderAddGroupAction()}
            width={500}
            height={500}
            onClose={handleModalClose}
        />
    );
}

export default AddMemberModal;
