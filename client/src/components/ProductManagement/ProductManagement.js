import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from './ProductManagement.module.css';
import { Button, Form, notification, Row, Col } from 'antd';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import {
    fetchCompanyList,
    fetchProductData,
    resetProductData,
    setProductCompanyItem,
    resetProductCompanyItem,
    fetchProductItemData,
    resetProductItem,
    fetchProductHierarchyData,
    resetProductHierarchy,
    fetchProductGroupData,
    fetchProductGuideData,
    fetchProductAssetData,
    resetProductGroup,
    resetProductGuide,
    resetProductAsset,
    setProductExpandedKey,
    resetProductExpandedKey,
    setProductID,
    resetProductID,
    setProductSelectKey,
    resetProductSelectKey,
} from '../../actions';
import CustomTree from '../Util/CustomTree';
import AddProductModal from '../Modals/AddProductModal';
import axios from 'axios';
import { authorizeRequest } from '../../utils/token';
import ProductManagementDetailCard from './ProductManagementDetailCard';
import ProductManagementTable from './ProductManagementTable';

const ProductManagement = () => {
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);
    const companies = useSelector(state => state.companies);
    const company_group = useSelector(state => state.company_group);
    const current_user = useSelector(state => state.current_user);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formRef, setFormRef] = useState(null);

    const handleTableData = useCallback(
        async product_id => {
            if (product_id === null) {
                dispatch(resetProductItem());
                dispatch(resetProductHierarchy());
                dispatch(resetProductGroup());
                dispatch(resetProductGuide());
                dispatch(resetProductAsset());
                dispatch(resetProductID());
            } else if (product_id !== undefined) {
                let selectedkey = [];
                selectedkey.push(product_id);
                dispatch(setProductSelectKey(selectedkey));
                if (
                    products.selected_product_item !== null &&
                    products.selected_product_item.id === product_id
                )
                    return;

                if (product_id === 'NULL') {
                    dispatch(setProductID(product_id));
                    return;
                }

                dispatch(fetchProductItemData(product_id));
                dispatch(fetchProductHierarchyData(product_id));
                dispatch(fetchProductGroupData(product_id));
                dispatch(fetchProductGuideData(product_id));
                dispatch(fetchProductAssetData(product_id));
                dispatch(setProductID(product_id));
            }
        },
        [dispatch, products.selected_product_item],
    );

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {
            handleTableData(null);
            dispatch(resetProductData());
            dispatch(resetProductCompanyItem());
            dispatch(resetProductExpandedKey());
            dispatch(resetProductSelectKey());
        };
    }, [dispatch, handleTableData]);

    const fetchProduct = useCallback(
        async company_id => {
            const Data = await dispatch(fetchProductData(company_id));

            const data = Data.payload;
            if (data[0].children.length === 0) {
                handleTableData(null);
            } else {
                handleTableData(data[0].children[0].key);
                dispatch(setProductExpandedKey(['NULL']));
            }
        },
        [dispatch, handleTableData],
    );

    const handleSelect = useCallback(
        id => {
            dispatch(setProductCompanyItem(id));
            fetchProduct(id);
        },
        [dispatch, fetchProduct],
    );

    const selectDefaultCompany = useCallback(async () => {
        const { company_id, is_system_admin } = current_user.data;
        // 시스템 어드민일시 회사 목록 요청
        if (is_system_admin) {
            const request = await dispatch(fetchCompanyList());

            // 회사 목록이 1개 이상일시 첫번째 회사 선택
            if (request.length > 0) {
                handleSelect(request[0].id);
            }
        } else {
            handleSelect(company_id);
        }
    }, [dispatch, current_user.data, handleSelect]);

    const saveFormRef = useCallback(node => {
        if (node !== null) {
            setFormRef(node);
        }
    }, []);

    useEffect(() => {
        selectDefaultCompany();
    }, [selectDefaultCompany]);

    const handleAddModalOpen = () => {
        setIsAddModalOpen(true);
    };

    const handleAddModalCancel = () => {
        setIsAddModalOpen(false);
    };

    const handleProductItemAdd = async () => {
        let parent_id = null;
        let level = 1;

        if (products.selected_product_item !== null && products.selected_product_id !== 'NULL') {
            parent_id = products.selected_product_item.id;
            level = products.selected_product_item.level + 1;
        }

        let tempExpandedKeys = [];
        tempExpandedKeys.push(parent_id || 'NULL');
        dispatch(setProductExpandedKey(tempExpandedKeys));

        formRef.validateFields(async (err, values) => {
            if (err) {
                return;
            }
            setIsSubmitting(true);
            const request = await axios.post(
                '/api/product',
                {
                    name: values.name,
                    description: values.description || null,
                    parent_id: parent_id,
                    level: level,
                    product_company_id: products.selected_product_company_id,
                },
                authorizeRequest(),
            );
            const { is_success, product } = request.data;
            if (is_success) {
                handleTableData(product.id);
                notification.success({ message: 'Product item has been added' });
                dispatch(fetchProductData(products.selected_product_company_id));
            } else {
                notification.error({ message: 'Product item cannot be added' });
            }
            formRef.resetFields();
            setIsSubmitting(false);
            setIsAddModalOpen(false);
        });
    };

    return (
        <Row className={styles.Row} gutter={14}>
            <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
                <div className={styles.ContentContainer}>
                    <React.Fragment>
                        {companies.data.length !== 0 && (
                            <CompanyFilterDropdown
                                companyList={companies.data}
                                fetching={company_group.is_fetching}
                                onSelect={id => handleSelect(id)}
                            />
                        )}
                        <div>
                            <Button
                                className={styles.AddItemBtn}
                                icon="plus"
                                type="test"
                                onClick={handleAddModalOpen}
                            >
                                Add Product
                            </Button>
                        </div>
                        <div className={styles.ListContainer}>
                            <div>
                                {products.length !== 0 && (
                                    <CustomTree
                                        itemName="Product"
                                        item={products.tree_data}
                                        onSelect={handleTableData}
                                        expandedKeysValue={products.selected_expanded_keys}
                                        onExpandedKey={keys =>
                                            dispatch(setProductExpandedKey(keys))
                                        }
                                        onResetExpandedKey={() =>
                                            dispatch(resetProductExpandedKey())
                                        }
                                        selectedKey={products.selected_key}
                                    />
                                )}
                            </div>
                            {products.selected_product_item === null ? null : (
                                <div className={styles.TableContainer}>
                                    <Form.Item label="Product Info">
                                        {products.selected_product_hierarchy}
                                    </Form.Item>
                                    <ProductManagementTable />
                                </div>
                            )}
                        </div>
                    </React.Fragment>
                </div>
                <AddProductModal
                    ref={saveFormRef}
                    isSubmitting={isSubmitting}
                    onCancel={handleAddModalCancel}
                    onOk={handleProductItemAdd}
                    visible={isAddModalOpen}
                />
            </Col>
            <Col className={styles.Col} xl={6} lg={6} md={6} sm={12} xs={24}>
                <ProductManagementDetailCard handleDefaultData={handleTableData} />
            </Col>
        </Row>
    );
};

export default ProductManagement;
