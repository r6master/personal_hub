import { fetchGroupAssetData, fetchGroupDetailData, fetchGroupHierarchyData, fetchGroupUserData, resetGroupDetailData, resetGroupHierarchyData, resetSelectedGroupAssetItem, resetSelectedGroupUserItem, setGroupItem } from "../../../../actions";

export const handleRefreshGroupData = (dispatch, groupID) => {
    if (groupID === null) {
        dispatch(resetSelectedGroupUserItem());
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