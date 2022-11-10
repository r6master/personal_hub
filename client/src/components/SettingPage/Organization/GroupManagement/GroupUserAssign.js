import axios from 'axios';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addUserToGroup, fetchGroupData, fetchUserGroup } from '../../../../actions';
import { checkTokenExpire } from '../../../../utils/auth';
import AddAssignUserModal from '../../../Common/Modal/AddAssignUserModal';
import SearchFrame from '../../../Common/Modal/SearchFrame';
import { authorizeRequest } from '../../../utils/token';

function GroupUserAssign(props) {
    const { isOpen, companyID, onClose } = props;

    const dispatch = useDispatch();

    const groupID = useSelector(state => state.groups.selected_group_item);
    const [searchParam] = React.useState({
        company_id: companyID,
        keyword: '',
        limit: 10,
    });

    const fetchAssignableUserList = async searchParam => {
        const request = await axios.get(
            `/api/company_user?company_id=${searchParam.company_id}&keyword=${searchParam.keyword}&limit=${searchParam.limit}`,
            await checkTokenExpire(),
        );

        return request.data;
    };

    const handleAddAssignUser = async userID => {
        const formData = {
            user_id: userID,
            group_id: groupID,
        };
        const request = await axios.post('/api/user_group', formData, authorizeRequest());
        const { is_success, users, message } = request.data;

        if (is_success) {
            dispatch(addUserToGroup(users));
        }
        dispatch(fetchGroupData(companyID));
        onClose();
    };

    return (
        <AddAssignUserModal
            isOpen={isOpen}
            onClick={handleAddAssignUser}
            onClose={onClose}
            onFetchList={fetchAssignableUserList}
            searchParam={searchParam}
        />

        // <SearchFrame
        // isOpen={isOpen}
        // title={'Assign User'}
        // searchType='User'
        // />
    );
}

export default GroupUserAssign;
