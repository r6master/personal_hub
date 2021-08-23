import React, { Component,useEffect,useState,useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import styles from './ProductManagement.module.css';
import {
    Button,
    Form,
    notification,
    Row,
    Col
  } from 'antd';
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
    resetProductAsset
  } from '../../actions';
import CustomTree from '../Util/CustomTree';
import AddProductModal from '../Modals/AddProductModal';
import axios from 'axios';
import { authorizeRequest } from '../../utils/token';
import ProductManagementDetailCard from './ProductManagementDetailCard';
import ProductManagementTable from './ProductManagementTable';

const ProductManagement = () => {
    const history = useHistory();
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);
    const companies = useSelector(state => state.companies);
    const company_group = useSelector(state => state.company_group);
    const current_user = useSelector(state => state.current_user);
    const[isAddModalOpen, setIsAddModalOpen] = useState(false);
    const[isSubmitting, setIsSubmitting] = useState(false);
    const [formRef, setFormRef] = useState(null);

    useEffect(() => {
      const { company_id, is_system_admin } = current_user.data;
      // 시스템 어드민일시 회사 목록 요청
      if (is_system_admin) {
      const request = dispatch(fetchCompanyList());

      // 회사 목록이 1개 이상일시 첫번째 회사 선택
      if (request.length > 0) {
          handleSelect(request[0].id);
      }
      } else {
          handleSelect(company_id);
      }

      // returned function will be called on component unmount 
      return () => {
        dispatch(resetProductData());
        dispatch(resetProductCompanyItem());
        handleTableData(null);
      }
    },[]);

    const saveFormRef = useCallback(node => {
      if (node !== null) {
        setFormRef(node);
      }
    }, []);

    const handleAddModalOpen = () => {
      setIsAddModalOpen(true);
    }

    const handleAddModalCancel = () => {
      setIsAddModalOpen(false);
    }

    const handleProductItemAdd = async() => {
      let parent_id = null;
      let level = 1;

      if(products.selected_product_item !== null){
        parent_id = products.selected_product_item.id;
        level = products.selected_product_item.level + 1;
      }

      formRef.validateFields(async (err, values) => {
        if (err) {
          return;
        }

        try {
          const request = await axios.post(
            '/api/product',
            {
              name: values.name,
              description: values.description || null,
              parent_id: parent_id,
              level: level,
              product_company_id: products.selected_product_company_id
            },
            authorizeRequest()
          );
          
          notification.success({ message: 'Product item has been added' });
          dispatch(fetchProductData(products.selected_product_company_id));
        } catch (err) {
          notification.error({ message: 'Product item cannot be added' });
        }
        formRef.resetFields();
        setIsAddModalOpen(false);
      });
    }

    const handleSelect = (id) => {
      dispatch(setProductCompanyItem(id));
      dispatch(fetchProductData(id));

      if(products.tree_data.length === 0){
        handleTableData(null);
      }
      else{
        handleTableData(products.tree_data[0].id);
      }
    }

    const handleTableData =  async(product_id) => {
      if(product_id === undefined || product_id === null){
        dispatch(resetProductItem());
        dispatch(resetProductHierarchy());
        dispatch(resetProductGroup());
        dispatch(resetProductGuide());
        dispatch(resetProductAsset());
      }
      else{
        dispatch(fetchProductItemData(product_id));
        dispatch(fetchProductHierarchyData(product_id));
        dispatch(fetchProductGroupData(product_id));
        dispatch(fetchProductGuideData(product_id));
        dispatch(fetchProductAssetData(product_id));
      }
    }
    
    return(
        <Row className={styles.Row} gutter={14}>
        <Col className={styles.Col} xl={18} lg={18} md={18} sm={12} xs={24}>
          <div className={styles.ContentContainer}>
            <React.Fragment>
                {companies.data.length !== 0 && 
                    <CompanyFilterDropdown
                    companyList={companies.data}
                    fetching={company_group.is_fetching}
                    onSelect={(id) => handleSelect(id)}
                  />
                }
              <div>
                <Button
                  className={styles.AddItemBtn}
                  icon='plus'
                  type='test'
                  onClick={handleAddModalOpen}
                >
                Add Product
                </Button>
              </div>
              <div className={styles.ListContainer}>
                <div> 
                  {
                    products.length !== 0 &&
                    <CustomTree 
                    itemName = 'Product'
                    item = {products.tree_data}
                    onSelect={handleTableData}
                    />
                  }
                </div>
                {products.selected_product_item === null ? null :
                  <div className={styles.TableContainer}>
                    <Form.Item label= 'Product Info'>
                    {products.selected_product_hierarchy}
                    </Form.Item>
                    <ProductManagementTable />
                    
                </div>
                }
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
          <ProductManagementDetailCard handleDefaultData={handleTableData}/>
        </Col>
      </Row>
    )
}
  
export default ProductManagement;