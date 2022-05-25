import React, { useState, useEffect } from 'react';
import { notification, Modal, Tree, Form } from 'antd';
import { fetchGroupData } from '../../actions';
import { useDispatch, useSelector } from 'react-redux';

const AssignGroupModal = props => {
    const dispatch = useDispatch();
    const groups = useSelector(state => state.groups);
    const current_user = useSelector(state => state.current_user);
    const [isModifying, setIsModifying] = useState(false);

    useEffect(() => {
        const { company_id } = current_user.data;
        dispatch(fetchGroupData(company_id));
    }, [current_user.data, dispatch]);
    // useEffect(() => {
    //     console.log(props.item, 'ddd');
    // }, []);

    const handleModalCancel = () => {
        props.onCancel();
        if (props.guide_mode === 'CREATE') props.onResetGroup();
        if (isModifying) props.onFetchGroup(props.guide_id);
        setIsModifying(false);
    };

    const onExpand = expandedKeys => {};

    const onCheck = (checkedKeys, info) => {
        let result = [];

        info.checkedNodes
            .filter(element => element.props.children.length === 0)
            .forEach(element => {
                console.log(element);
                result.push(element.key);
            });
        console.log(result);
        dispatch(props.onChangeGroup(result));
        setIsModifying(true);
    };

    const onSelect = (selectedKeys, info) => {
        console.log({ selectedKeys });

        onCheck(selectedKeys);
    };

    const handleModalOk = () => {
        if (props.modalType === 'asset') {
            if (props.item.length > 0) {
                props.onCancel();

                if (props.handleGroupPath !== null) props.handleGroupPath();

                if (props.onGroupChange !== null) props.onGroupChange();
            } else {
                notification.warning({
                    message: 'You must select at least one asset for this guide',
                });
            }
        }

        if (props.modalType === 'product') {
            props.onCancel();

            if (props.handleGroupPath !== null) props.handleGroupPath();

            if (props.onGroupChange !== null) props.onGroupChange();
        }

        if (props.modalType === 'guide') {
            if (props.item.length > 0) {
                props.onCancel();

                if (props.handleGroupPath !== null) props.handleGroupPath();

                if (props.onGroupChange !== null) props.onGroupChange();
            } else {
                notification.warning({
                    message: 'You must select at least one group for this guide',
                });
            }
        }
    };

    return (
        <Modal
            closable={false}
            title="Assign Group"
            visible={props.visible}
            onCancel={handleModalCancel}
            onOk={handleModalOk}
            okButtonProps={{ disabled: !isModifying, icon: 'check' }}
            cancelText="Cancel"
            cancelButtonProps={{ icon: 'close' }}
            width="250px"
        >
            <Form.Item label="Group Info">
                <Tree
                    checkable
                    treeData={groups.tree_data}
                    onExpand={onExpand}
                    onCheck={onCheck}
                    onSelect={onSelect}
                    checkedKeys={props.item}
                />
            </Form.Item>
        </Modal>
    );
};
export default AssignGroupModal;
