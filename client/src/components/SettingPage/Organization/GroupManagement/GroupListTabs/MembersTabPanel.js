import React from 'react';
import styles from '../../../Style/GroupManagement.module.css';
import SearchBox from '../../../../Common/ETC/SearchBox';
import GroupManagementButton from '../GroupManagementButton';
import UserAvatar from '../../../../Common/ETC/UserAvatar';
import { useSelector } from 'react-redux';
import MoreOption from '../../../../Common/Button/MoreOption';
import MoreOptionDropDown from '../../../../Common/ETC/MoreOptionDropDown';

function MembersTabPanel(props) {
    const testUserArray = [
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: 'cac48a97-42a1-429d-9165-c6691a9cb69b',
            first_name: 'soeun',
            last_name: 'kim',
            email: 'soeunkim@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: '1',
            first_name: 'a',
            last_name: 'kim',
            email: 'a@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: '2',
            first_name: 'b',
            last_name: 'kim',
            email: 'b@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: '3',
            first_name: 'c',
            last_name: 'kim',
            email: 'c@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: '4',
            first_name: 'd',
            last_name: 'kim',
            email: 'd@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: '5',
            first_name: 'e',
            last_name: 'kim',
            email: 'e@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: '6',
            first_name: 'f',
            last_name: 'kim',
            email: 'f@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
        {
            group_id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            id: '20b9da41-94ba-40e5-bec8-8c1e915b227e',
            user_id: '7',
            first_name: 'g',
            last_name: 'kim',
            email: 'g@zinnotech.com',
            profile_url: null,
            role_name: 'General User',
        },
    ];

    const groupUserData = useSelector(state => state.groups.selected_group_user_data);

    const [selectedUserID, setSelectedUserID] = React.useState(null);

    const handleClickMoreOption = (userID) => {
        setSelectedUserID(userID)
    }

    const renderMoreOption = () => {
        let result = [];
        result.push({
            title: <span className="Body1 DeleteBtn">Remove From Group</span>,
            // onClick: () => handleDetailClick(space),
        });
        return result;
    };

    const renderMemberItem = userInfoArray => {
        if (groupUserData.length === 0) return null;
        const MemberItems = userInfoArray.map(userInfo => {
            return (
                <div key={userInfo.user_id} className={styles.MemberItem}>
                    <div className={styles.MemberIdentification}>
                        <UserAvatar user={userInfo} />
                        <div className={styles.MemberTitle}>
                            <label className="Body_16pt">
                                {userInfo.first_name + ' ' + userInfo.last_name}
                            </label>
                            <label className="Stylized_Caption1">{userInfo.email}</label>
                        </div>
                    </div>
                    <div>
                        <MoreOptionDropDown
                            onMoreOptionClick={() => handleClickMoreOption(userInfo.user_id)}
                            childNodes={renderMoreOption()}
                        />
                    </div>
                </div>
            );
        });
        return MemberItems;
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
                        // onKeyPress={handleSearchList}
                        onSearchList={null}
                        searchList={[]}
                        keyword={''}
                        // onChangeKeyword={handleChangeKeyword}
                        detailSearchComponent={null}
                        onDetailSearchCancel={null}
                        onDetailSearchClick={null}
                    />
                    <span className="SmallTitle">{`${groupUserData.length} Members`}</span>
                </div>

                <GroupManagementButton text={'Add Member'} />
            </div>
            <div className={styles.MemberList}>{renderMemberItem(testUserArray)}</div>
        </div>
    );
}

export default MembersTabPanel;
