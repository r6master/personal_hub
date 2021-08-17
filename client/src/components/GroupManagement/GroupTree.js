import React from 'react';
import {
    Tree,
    Icon,
    Form
  } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import styles from './GroupManagement.module.css';
import {
    setGroupItem,
    fetchGroupUserData,
    fetchGroupGuideData,
    fetchGroupAssetData,
    fetchGroupDetailData,
    fetchGroupHierarchyData,
    resetSelectedGroupItem,
    resetSelectedGroupUserItem,
    resetSelectedGroupGuideItem,
    resetSelectedGroupAssetItem,
    resetGroupDetailData,
    resetGroupHierarchyData,
    fetchUserGroup,
    resetUserGroup
  
  } from '../../actions';

const GroupTree = (props) => {
    const dispatch = useDispatch();
    const groups = useSelector(state => state.groups);

    const createTreeNodes = (data, parent_id) => {
        if(data == null){
          return;
        }
        
        let parentGroup = data.filter(element => element.parent_id === parent_id);
        let result = [];
        
        parentGroup.forEach(element => {
            result.push({
                title: element.name,
                key: element.id,
                children:createTreeNodes(data, element.id)
            })
        });
    
        return result;
    }

    return(
        <Form.Item label={groups.data == null ? '':'Group'} className={styles.treeBox}>
            <Tree
            showLine={false}
            switcherIcon={<Icon type="down" />}
            treeData={createTreeNodes(groups.data, null)}
            onSelect={key=> props.onSelect(key[0])}
            >
            </Tree>
        </Form.Item>
    );
    
}
export default GroupTree;