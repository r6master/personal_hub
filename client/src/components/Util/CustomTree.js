import React from 'react';
import {
    Tree,
    Icon,
    Form
  } from 'antd';
import styles from './CustomTree.module.css';

const CustomTree = (props) => {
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
        <Form.Item label={props.itemName} className={styles.treeBox}>
            <Tree
            showLine={false}
            switcherIcon={<Icon type="down" />}
            treeData={createTreeNodes(props.item, null)}
            onSelect={key=> props.onSelect(key[0])}
            >
            </Tree>
        </Form.Item>
    );
    
}
export default CustomTree;