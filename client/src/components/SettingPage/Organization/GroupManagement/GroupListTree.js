import { TreeItem, TreeView } from '@mui/lab';
import React from 'react';
import ChevronRight from '../../../Common/Icon/ChevronRight';
import ChevronDown from '../../../Common/Icon/ChevronDown';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGroupData, fetchGroupDetailData, fetchGroupHierarchyData, fetchGroupUserData, setGroupCompanyItem, setGroupItem } from '../../../../actions';
import { handleGroupData } from './utils';

function GroupListTree(props) {
    // const { newGroupID } = props;
    const dispatch = useDispatch();

    const groupData = useSelector(state => state.groups.tree_data);
    const selectedGroupID = useSelector(state => state.groups.selected_group_item);

    const [initSelectedItem, setInitSelectedItem] = React.useState(null)

    React.useEffect(()=>{
        if(groupData.length !== 0 && !selectedGroupID && groupData[0]?.children.length !== 0){
            const firstNodeID = groupData[0].children[0].key
            setInitSelectedItem(firstNodeID)
            handleGroupData(dispatch, firstNodeID)
        }
    },[groupData])

    const handleGroupSelect = (groupID) => {
        handleGroupData(dispatch, groupID)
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
                    selected={selectedGroupID ? selectedGroupID : initSelectedItem}
                    defaultExpanded={['NULL']}
                >
                    {renderTreeItem(groupData[0])}
                </TreeView>
            ) : null}
        </>
    );
}

export default GroupListTree;
