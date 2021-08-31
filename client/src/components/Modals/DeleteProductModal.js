import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {  Modal, Typography } from 'antd';

const { Text } = Typography;

const DeleteProductModal = (props) => {
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);

    const { name } = products.selected_product_item;
    const path = products.selected_product_hierarchy || '';

    return(
        <Modal
        destroyOnClose
        title='Delete Item'
        visible={props.visible}
        onOk={props.onOk}
        onCancel={props.onCancel}
        okText='Yes'
        cancelText='No'
        okButtonProps={{
          ghost: true,
          type: 'danger',
          icon: 'check',
          loading: props.isDeleting,
        }}
        cancelButtonProps={{ icon: 'close' }}
      >
        <Typography>Are you sure you want to delete this item?</Typography>
        <Typography>
          <Text strong>Hierarchy:</Text> {path}
        </Typography>
        <Typography>
          <Text strong>Name:</Text> {name}
        </Typography>
      </Modal>
    )
}

export default DeleteProductModal;