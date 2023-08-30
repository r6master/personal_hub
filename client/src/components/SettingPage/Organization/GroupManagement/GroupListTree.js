import { TreeItem, TreeView } from '@mui/lab';
import React from 'react';
import ChevronRight from '../../../Common/Icon/ChevronRight';
import ChevronDown from '../../../Common/Icon/ChevronDown';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGroupData } from '../../../../actions';

function GroupListTree(props) {
    const { companyID } = props;
    const dispatch = useDispatch();

    const groupData = useSelector(state => state.groups.tree_data);

    React.useEffect(() => {
        // console.log(companyID)
        dispatch(fetchGroupData(companyID));
    }, []);
    React.useEffect(() => {
        console.log(groupData);
    }, [groupData]);

    const renderTreeItem = treeData => {
        console.log(treeData.key)
        if(treeData.children.length === 0)return
        return (
            <TreeItem nodeId={treeData.key} label={treeData.title}>
                { 
                treeData.children.map(child => {
                 
                    return renderTreeItem(child)
                }
                    
                ) }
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
