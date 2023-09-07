import { fetchGroupAssetData, fetchGroupDetailData, fetchGroupHierarchyData, fetchGroupUserData, resetGroupDetailData, resetGroupHierarchyData, resetSelectedGroupAssetItem, resetSelectedGroupUserData, resetSelectedGroupUserItem, setGroupItem } from "../../../../actions";

export const handleGroupData = (dispatch, groupID) => {
    if (groupID === null) {
        dispatch(resetSelectedGroupUserData());
        dispatch(resetSelectedGroupAssetItem());
        dispatch(resetGroupDetailData());
        dispatch(resetGroupHierarchyData());
    } else if (groupID !== undefined) {
        // if (groups.selected_group_item === groupID) return;

        if (groupID === 'NULL') {
            dispatch(setGroupItem(groupID));
            return;
        }
        dispatch(setGroupItem(groupID));
        dispatch(fetchGroupHierarchyData(groupID));
        dispatch(fetchGroupUserData(groupID));
        dispatch(fetchGroupAssetData(groupID));
        dispatch(fetchGroupDetailData(groupID));
    }
}