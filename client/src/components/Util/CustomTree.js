import React from 'react';
import {
    Tree,
    Icon,
    Form
  } from 'antd';
import styles from './CustomTree.module.css';

const CustomTree = (props) => {
    return(
        <Form.Item label={props.itemName} className={styles.treeBox}>
            <Tree
            showLine={false}
            switcherIcon={<Icon type="down" />}
            treeData={props.item}
            onSelect={key=> props.onSelect(key[0])}
            >
            </Tree>
        </Form.Item>
    );
    
}
export default CustomTree;