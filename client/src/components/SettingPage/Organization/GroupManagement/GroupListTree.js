import { TreeItem, TreeView } from '@mui/lab';
import React from 'react';
import ChevronRight from '../../../Common/Icon/ChevronRight';
import ChevronDown from '../../../Common/Icon/ChevronDown';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGroupData } from '../../../../actions';

function GroupListTree(props) {
    const {companyID} = props
    const dispatch = useDispatch();

    const groupData = useSelector(state=> state.groups.tree_data)

    React.useEffect(()=>{
        // console.log(companyID)
        dispatch(fetchGroupData(companyID))
    },[])
    React.useEffect(()=>{
        console.log(groupData)
    },[groupData])

    return (
        <>        
        {groupData.length > 0 ? (<TreeView
        defaultCollapseIcon={<ChevronDown/>}
        defaultExpandIcon={<ChevronRight/>}
        >
            {/* {} */}
            <TreeItem nodeId='1' label={groupData[0].title}>
                <TreeItem nodeId='2' label='HR' />
            </TreeItem>
        </TreeView>) : null}
        </>

    );
}

export default GroupListTree;