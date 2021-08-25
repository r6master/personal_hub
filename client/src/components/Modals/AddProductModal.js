import React, { Component } from 'react';
import { Input, Form, Modal, Typography } from 'antd';
import styles from './Modals.module.css';
import { useDispatch, useSelector } from 'react-redux';

const { Text } = Typography;

const AddProductModal = (props) => {
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);
    const { getFieldDecorator } = props.form;
    return(
        <Modal
        destroyOnClose
        title='Add Item'
        okButtonProps={{ icon: 'plus', loading: props.isSubmitting }}
        okText='Add'
        cancelButtonProps={{ icon: 'close' }}
        visible={props.visible}
        onOk={props.onOk}
        onCancel={props.onCancel}
      >
        <div>
          <Typography>
            <Text strong>Hierarchy:</Text> {products.selected_product_id !== 'NULL' ? products.selected_product_hierarchy : 'ALL'}
          </Typography>
          <Form>
            <Form.Item label='Name'>
              {getFieldDecorator('name', {
                rules: [{ required: true, message: 'name is required' }],
              })(
                <Input
                  autoFocus
                  autoComplete='off'
                  className={styles.ProductInput}
                  placeholder='Enter an name'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('description', {})(
                <Input
                  autoComplete='off'
                  className={styles.ProductInput}
                  placeholder='Enter an description'
                />
              )}
            </Form.Item>
          </Form>
        </div>
      </Modal>
    )
}

const ModalForm = Form.create({ name: "product_form" })(AddProductModal);

export default ModalForm;