import axios from 'axios';
import React, { useState } from 'react';
import { Button, Card, Form, Typography, Input, notification } from 'antd';
import Loader from '../../../Common/ETC/Loader';
import { checkTokenExpire, fetchToken } from '../../../../utils/auth';
import { fetchProductData, fetchProductItemData } from '../../../../actions';
import styles from '../../Style/Organization.module.css';
import { useDispatch, useSelector } from 'react-redux';
import DeleteProductModal from '../../../Modals/DeleteProductModal';

const { TextArea } = Input;

const style = {
    height: '90%',
    overflowY: 'scroll',
    overflowWrap: 'break-word',
};

const ProductManagementDetailCard = props => {
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);
    const [isModifying, setIsModifying] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

    const handleSubmit = e => {
        e.preventDefault();
        props.form.validateFields(async (err, value) => {
            setIsSubmitting(true);
            if (!err) {
                const id = products.selected_product_item.id;
                const formData = {
                    id: id,
                    name: value.name,
                    description: value.description,
                };

                const request = await axios.put('/api/product', formData, await checkTokenExpire());
                const { is_success } = request.data;
                if (is_success) {
                    dispatch(fetchProductItemData(id));
                    dispatch(fetchProductData(products.selected_product_company_id));

                    notification.success({ message: 'Product info has been modified' });
                } else {
                    notification.error({ message: 'Product info could not be modified' });
                }

                setIsModifying(false);
                setIsSubmitting(false);
                props.form.resetFields();
            }
        });
    };

    const handleEdit = () => {
        setIsModifying(true);
    };

    const handleEditCancel = () => {
        setIsModifying(false);
        props.form.resetFields();
    };

    const handleDeleteModalOpen = () => {
        setIsDeleteModalVisible(true);
    };

    const handleDeleteModalOk = async () => {
        const { id, parent_id } = products.selected_product_item;
        const request = await axios.delete('/api/product', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id },
        });
        const { is_success } = request.data;
        if (is_success) {
            dispatch(fetchProductData(products.selected_product_company_id));
            props.handleDefaultData(parent_id);

            notification.success({ message: 'Product item has been deleted' });
        } else {
            notification.error({ message: 'Product item cannot be deleted' });
        }
        setIsDeleteModalVisible(false);
    };
    const handleDeleteModalCancel = () => {
        setIsDeleteModalVisible(false);
    };

    const renderLoading = () => {
        return <Loader delay={1000} height="100%" tip="" />;
    };
    const renderDefaultMessage = () => {
        return <Typography>Select a row for detail</Typography>;
    };
    const renderGroupDetail = data => {
        return (
            <Form onSubmit={handleSubmit}>
                <Form.Item label="Name">
                    {props.form.getFieldDecorator('name', {
                        initialValue: data.name,
                        rules: isModifying ? [{ required: true, message: 'Name is required' }] : [],
                    })(<Input autoFocus autoComplete="off" disabled={!isModifying} type="text" />)}
                </Form.Item>
                <Form.Item label="Description">
                    {props.form.getFieldDecorator('description', {
                        initialValue: data.description,
                    })(
                        <TextArea
                            autoSize
                            autoComplete="off"
                            disabled={!isModifying}
                            type="text"
                        />,
                    )}
                </Form.Item>
            </Form>
        );
    };

    const renderBtns = () => {
        return (
            <div>
                {isModifying ? (
                    <Button
                        block
                        className={styles.Button}
                        disabled={!props.form.isFieldsTouched()}
                        htmlType="submit"
                        icon="save"
                        loading={isSubmitting}
                        size="large"
                        type="primary"
                        onClick={handleSubmit}
                    >
                        Save
                    </Button>
                ) : (
                    <Button
                        block
                        className={styles.Button}
                        icon="edit"
                        size="large"
                        type="primary"
                        onClick={handleEdit}
                    >
                        Edit
                    </Button>
                )}
                {isModifying ? (
                    <Button
                        block
                        className={styles.Button}
                        icon="close"
                        size="large"
                        onClick={handleEditCancel}
                    >
                        Cancel
                    </Button>
                ) : (
                    <Button
                        block
                        className={styles.Button}
                        icon="delete"
                        size="large"
                        type="danger"
                        onClick={handleDeleteModalOpen}
                    >
                        Delete
                    </Button>
                )}
            </div>
        );
    };

    return (
        <React.Fragment>
            <Card bodyStyle={style} className={styles.DetailCard} title="Detail">
                <div className={styles.DetailContainer}>
                    {products.is_fetching_selected_item &&
                        products.selected_product_item === null &&
                        renderLoading()}
                    {!products.is_fetching_selected_item &&
                        products.selected_product_item === null &&
                        renderDefaultMessage()}
                    {!products.is_fetching_selected_item &&
                        products.selected_product_item !== null &&
                        renderGroupDetail(products.selected_product_item)}
                    {!products.is_fetching_selected_item &&
                        products.selected_product_item !== null &&
                        renderBtns()}
                </div>
            </Card>
            {!products.is_fetching_selected_item && products.selected_product_item ? (
                <DeleteProductModal
                    onCancel={handleDeleteModalCancel}
                    onOk={handleDeleteModalOk}
                    visible={isDeleteModalVisible}
                />
            ) : null}
        </React.Fragment>
    );
};
export default Form.create({ name: 'modify-product' })(ProductManagementDetailCard);
