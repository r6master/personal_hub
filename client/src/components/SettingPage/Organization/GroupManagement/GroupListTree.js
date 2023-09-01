import { TreeItem, TreeView } from '@mui/lab';
import React from 'react';
import ChevronRight from '../../../Common/Icon/ChevronRight';
import ChevronDown from '../../../Common/Icon/ChevronDown';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGroupData, fetchGroupDetailData, fetchGroupHierarchyData, fetchGroupUserData, setGroupItem } from '../../../../actions';

function GroupListTree(props) {
    const { companyID } = props;
    const dispatch = useDispatch();

    const groupData = useSelector(state => state.groups.tree_data);

    React.useEffect(() => {
        dispatch(fetchGroupData(companyID));
    }, []);

    const handleGroupSelect = (groupID) => {
        // Group item 선택시 상세정보 불러오기
        dispatch(fetchGroupDetailData(groupID))
        dispatch(fetchGroupHierarchyData(groupID))
        dispatch(fetchGroupUserData(groupID))
    }

    const renderTreeItem = treeData => {
        return (
            <TreeItem key={treeData.key} nodeId={treeData.key} label={<div onClick={()=>handleGroupSelect(treeData.key)}>{treeData.title}</div>} >
                {treeData.children.map(child => {
                    return renderTreeItem(child);
                })}
            </TreeItem>
        );
    };

    return (
        <>
            {groupData.length > 0 ? (
                <TreeView
                    defaultCollapseIcon={<ChevronDown />}
                    defaultExpandIcon={<ChevronRight />}
                >
                    {renderTreeItem(groupData[0])}
                </TreeView>
            ) : null}
        </>
    );
}

export default GroupListTree;
