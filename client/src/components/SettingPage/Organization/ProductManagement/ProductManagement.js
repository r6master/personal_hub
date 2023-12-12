import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../../Style/Organization.module.css';
import '../../Style/Organization.css';
import { Button, Form, notification } from 'antd';
import CompanyFilterDropdown from '../../../Common/SelectBox/CompanyFilterDropdown';
import {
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
    setCompanies,
    resetCompanies,

} from '../../../../actions';
import CustomTree from '../../../Util/CustomTree';
import AddProductModal from '../../../Modals/AddProductModal';
import ProductManagementDetailCard from './ProductManagementDetailCard';
import ProductManagementTable from './ProductManagementTable';

const ProductManagement = () => {
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);
    const companies = useSelector(state => state.companies.companies);
    const current_user = useSelector(state => state.current_user);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formRef, setFormRef] = useState(null);

    const handleTableData = async product_id => {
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
    };

    useEffect(() => {
        fetchCompanies()
        // returned function will be called on component unmount
        return () => {
            handleTableData(null);
            dispatch(resetProductData());
            dispatch(resetProductCompanyItem());
            dispatch(resetProductExpandedKey());
            dispatch(resetProductSelectKey());
            dispatch(resetCompanies());
        };
    }, [dispatch]);

    useEffect(() => {
        selectDefaultCompany();
    }, [companies]);

    const fetchCompanies = async () => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setCompanies(result.companies));
        }
    };

    const fetchProduct = useCallback(
        async company_id => {
            const Data = await dispatch(fetchProductData(company_id));
            const data = Data.payload;

            if (data[0]?.children?.length === 0) {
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
            if (id === null) return;
            dispatch(setProductCompanyItem(id));
            fetchProduct(id);
        },
        [dispatch, fetchProduct],
    );

    const selectDefaultCompany = async () => {
        const { company_id, is_system_admin } = current_user.data;
        // 시스템 어드민일시 회사 목록 요청
        if (is_system_admin) {
            // 회사 목록이 1개 이상일시 첫번째 회사 선택
            if (companies.length > 0) {
                handleSelect(companies[1].id);
            }
        } else {
            handleSelect(company_id);
        }
    };

    const saveFormRef = useCallback(node => {
        if (node !== null) {
            setFormRef(node);
        }
    }, []);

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
                await checkTokenExpire(),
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
        <div className="ProductManagementContainer">
            <div className={styles.ContentContainer}>
                <div className={styles.ProductManagementDropdown}>
                    <CompanyFilterDropdown
                        onChange={element => handleSelect(element.id)}
                    />
                </div>
                <div>
                    {current_user.data.is_system_admin && (
                        <Button
                            className={styles.AddItemBtn}
                            icon="plus"
                            type="test"
                            onClick={handleAddModalOpen}
                        >
                            Add Product
                        </Button>
                    )}
                </div>
                <div className={styles.ListContainer}>
                    <div>
                        {products.length !== 0 && (
                            <CustomTree
                                itemName="Product"
                                item={products.tree_data}
                                onSelect={handleTableData}
                                expandedKeysValue={products.selected_expanded_keys}
                                onExpandedKey={keys => dispatch(setProductExpandedKey(keys))}
                                onResetExpandedKey={() => dispatch(resetProductExpandedKey())}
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
            </div>
            <AddProductModal
                ref={saveFormRef}
                isSubmitting={isSubmitting}
                onCancel={handleAddModalCancel}
                onOk={handleProductItemAdd}
                visible={isAddModalOpen}
            />

            <ProductManagementDetailCard handleDefaultData={handleTableData} />
        </div>
    );
};

export default ProductManagement;
