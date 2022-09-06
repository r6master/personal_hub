import React, { useEffect, useState } from 'react';
import { Tree, Icon, Form } from 'antd';
import styles from './CustomTree.module.css';

const { TreeNode } = Tree;

const CustomTree = props => {
    const [autoExpandParent, setAutoExpandParent] = useState(true);

    useEffect(() => {
        console.log(props.item);
    }, [props.item]);

    const onExpand = expandedKeys => {
        props.onExpandedKey(expandedKeys);
        setAutoExpandParent(true);
    };

    const renderTreeNodes = data =>
        data.map(item => {
            if (item.children) {
                return (
                    <TreeNode title={item.title} key={item.key} dataRef={item}>
                        {renderTreeNodes(item.children)}
                    </TreeNode>
                );
            }
            return <TreeNode key={item.key} {...item} />;
        });

    return (
        <Form.Item label={props.itemName} className={styles.treeBox}>
            <Tree
                showLine={false}
                onExpand={onExpand}
                switcherIcon={<Icon type="down" />}
                onSelect={key => props.onSelect(key[0])}
                autoExpandParent={autoExpandParent}
                selectedKeys={props.selectedKey}
                expandedKeys={props.expandedKeysValue}
            >
                {props.item.length !== 0 && renderTreeNodes(props.item)}
            </Tree>
        </Form.Item>
    );
};
export default CustomTree;
