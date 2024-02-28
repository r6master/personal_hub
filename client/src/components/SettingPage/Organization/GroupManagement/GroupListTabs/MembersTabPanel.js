import React from 'react';
import styles from '../../../Style/GroupManagement.module.css';
import SearchBox from '../../../../Common/ETC/SearchBox';
import GroupManagementButton from '../GroupManagementButton';
import UserAvatar from '../../../../Common/Info/UserAvatar';
import { useDispatch, useSelector } from 'react-redux';
import MoreOption from '../../../../Common/Button/MoreOption';
import MoreOptionDropDown from '../../../../Common/ETC/MoreOptionDropDown';
import AddMemberModal from '../Modal/AddMemberModal';
import { fetchToken } from '../../../../../utils/auth';
import axios from 'axios';
import { fetchGroupUserData } from '../../../../../actions';

function MembersTabPanel(props) {
    const dispatch = useDispatch();

    const groupUserData = useSelector(state => state.groups.selected_group_user_data);
    const selectedGroupID = useSelector(state => state.groups.selected_group_item);

    const [selectedUserID, setSelectedUserID] = React.useState(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [searchKeyword, setSearchKeyword] = React.useState('');
    const [userList, setUserList] = React.useState([]);

    React.useEffect(() => {
        setUserList(groupUserData);
    }, [groupUserData]);

    const handleClickMoreOption = userID => {
        setSelectedUserID(userID);
    };

    const handleModalOpen = () => {
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
    };

    const handleChangeKeyword = value => {
        setSearchKeyword(value);
    };

    const handleSearchMember = keyword => {
        if (!groupUserData) return;
        if (keyword === '' || keyword === null) {
            return setUserList(groupUserData);
        }

        let searchedUserList = [];

        groupUserData.forEach(user => {
            const { first_name, last_name, email } = user;
            const userInfo = `${first_name} ${last_name} ${email}`;

            if (userInfo.toLowerCase().includes(keyword)) {
                searchedUserList.push(user);
            }
        });

        setUserList(searchedUserList);
    };

    const removeMember = async userGroupId => {
        const request = await axios.delete('/api/user_group', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: userGroupId },
        });

        const { is_success, message } = request.data;

        if (is_success) {
            dispatch(fetchGroupUserData(selectedGroupID));
        } else {
            console.log(message);
        }
    };

    const renderMoreOption = userGroupId => {
        let result = [];
        result.push({
            title: <span className="Body1 DeleteBtn">Remove From Group</span>,
            onClick: () => removeMember(userGroupId),
        });
        return result;
    };

    const renderMemberItem = memberInfoArray => {
        if (!memberInfoArray.length || memberInfoArray.length === 0) return null;
        const memberItems = memberInfoArray.map(memberInfo => {
            const userGroupId = memberInfo.id;
            return (
                <div key={memberInfo.user_id} className={styles.MemberItem}>
                    <div className={styles.MemberIdentification}>
                        <UserAvatar user={memberInfo} />
                        <div className={styles.MemberTitle}>
                            <label className="Body_16pt">
                                {memberInfo.first_name + ' ' + memberInfo.last_name}
                            </label>
                            <label className="Stylized_Caption1">{memberInfo.email}</label>
                        </div>
                    </div>
                    <div>
                        <MoreOptionDropDown
                            onMoreOptionClick={() => handleClickMoreOption(memberInfo.user_id)}
                            childNodes={renderMoreOption(userGroupId)}
                        />
                    </div>
                </div>
            );
        });
        return memberItems;
    };

    return (
        <div className={styles.MembersTabPanel}>
            <div className={styles.MemberListHeader}>
                <div className={styles.MemberSearch}>
                    <SearchBox
                        width="15.54rem"
                        height="2.5rem"
                        isDetailSearchOption={false}
                        isDetailSearchWindow={false}
                        searchType={'User'}
                        onKeyPress={handleSearchMember}
                        onSearchList={null}
                        searchList={[]}
                        keyword={searchKeyword}
                        onChangeKeyword={handleChangeKeyword}
                        detailSearchComponent={null}
                        onDetailSearchCancel={null}
                        onDetailSearchClick={null}
                    />
                    <span className="SmallTitle">{`${
                        groupUserData.length ? groupUserData.length : 0
                    } Members`}</span>
                </div>

                {selectedGroupID !== 'NULL' && selectedGroupID ? (
                    <GroupManagementButton text={'Add Member'} onClick={handleModalOpen} />
                ) : null}
            </div>
            <div className={styles.TabPanelList}>{renderMemberItem(userList)}</div>
            {isModalOpen ? (
                <AddMemberModal isModalOpen={isModalOpen} onClose={handleModalClose} />
            ) : null}
        </div>
    );
}

export default MembersTabPanel;
