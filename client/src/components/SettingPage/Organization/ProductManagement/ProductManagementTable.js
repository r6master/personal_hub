import React, { useState } from 'react';
import { Empty, Form } from 'antd';
import MaterialTable, { MTableBodyRow } from 'material-table';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AssignGroupModal from '../../../Modals/AssignGroupModal';
import {
    fetchProductGroupData,
    setGroupItem,
    changeProductGroup,
    setGroupCompanyItem,
} from '../../../../actions';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';

const tableStyle = { marginBottom: '1em', boxShadow: 'none' };

const GroupManagementTable = () => {
    const history = useHistory();
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);
    const [selectedProductGroup, setSelectedProductGroup] = useState(null);
    const [selectedProductGuide, setSelectedProductGuide] = useState(null);
    const [selectedProductAsset, setSelectedProductAsset] = useState(null);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);

    const handleGroupDoubleClick = id => {
        dispatch(setGroupCompanyItem(products.selected_product_company_id));
        dispatch(setGroupItem(id));
        history.push(`/group/management`);
    };

    const handleGuideDoubleClick = id => {
        history.push(`/guide/view/${id}`);
    };

    const handleAssetDoubleClick = id => {
        history.push(`/resource/view/${id}`);
    };

    const handleGroupRowStyle = rowData => {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === selectedProductGroup ? '#e6f7ff' : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === selectedProductGroup
                    ? '0.3em solid #1890ff'
                    : 'none',
        };
    };

    const handleGuideRowStyle = rowData => {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === selectedProductGuide ? '#e6f7ff' : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === selectedProductGuide
                    ? '0.3em solid #1890ff'
                    : 'none',
        };
    };

    const handleAssetRowStyle = rowData => {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === selectedProductAsset ? '#e6f7ff' : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === selectedProductAsset
                    ? '0.3em solid #1890ff'
                    : 'none',
        };
    };

    const handleGroupRowClick = (_e, data) => {
        if (selectedProductGroup !== data.tableData.id) {
            setSelectedProductGroup(data.tableData.id);
        }
    };

    const handleGuideRowClick = (_e, data) => {
        if (selectedProductGuide !== data.tableData.id) {
            setSelectedProductGuide(data.tableData.id);
        }
    };

    const handleAssetRowClick = (_e, data) => {
        if (selectedProductAsset !== data.tableData.id) {
            setSelectedProductAsset(data.tableData.id);
        }
    };

    const getGroupColumns = () => {
        return [
            { title: 'NAME', field: 'name', defaultSort: 'asc' },
            { title: 'PATH', field: 'path', searchable: false },
        ];
    };

    const getColumns = () => {
        return [
            { title: 'TITLE', field: 'title', defaultSort: 'asc' },
            { title: 'TYPE', field: 'type', searchable: false },
            { title: 'CREATOR', field: 'creator', searchable: false },
        ];
    };

    const getGroupTableLocalization = () => {
        return {
            body: {
                emptyDataSourceMessage: (selectedProductGroup === null ||
                    products.selected_product_group.length === 0) && (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
            },
            header: { actions: '' },
        };
    };

    const getGuideTableLocalization = () => {
        return {
            body: {
                emptyDataSourceMessage:
                    selectedProductGuide === null ||
                    products.selected_product_guide.length === 0 ? (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ) : (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ),
            },
            header: { actions: '' },
        };
    };

    const getAssetTableLocalization = () => {
        return {
            body: {
                emptyDataSourceMessage:
                    selectedProductGroup === null ||
                    products.selected_product_asset.length === 0 ? (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ) : null,
            },
            header: { actions: '' },
        };
    };

    const getGroupTableOptions = () => {
        return {
            actionsColumnIndex: -1,
            draggable: false,
            debounceInterval: 500,
            emptyRowsWhenPaging: false,
            headerStyle: {
                backgroundColor: '#1890ff',
                color: '#ffffff',
            },
            maxBodyHeight: '190px',
            minBodyHeight: '190px',
            pageSize: 10,
            pageSizeOptions: [5, 10, 25],
            paginationType: 'normal',
            rowStyle: handleGroupRowStyle,
            search: true,
            searchFieldAlignment: 'left',
            showTitle: false,
            sorting: true,
        };
    };

    const getGuideTableOptions = () => {
        return {
            actionsColumnIndex: -1,
            draggable: false,
            debounceInterval: 500,
            emptyRowsWhenPaging: false,
            headerStyle: {
                backgroundColor: '#1890ff',
                color: '#ffffff',
            },
            maxBodyHeight: '190px',
            minBodyHeight: '190px',
            pageSize: 10,
            pageSizeOptions: [5, 10, 25],
            paginationType: 'normal',
            rowStyle: handleGuideRowStyle,
            search: false,
            searchFieldAlignment: 'left',
            showTitle: false,
            toolbar: false,
        };
    };

    const getAssetTableOptions = () => {
        return {
            actionsColumnIndex: -1,
            draggable: false,
            debounceInterval: 500,
            emptyRowsWhenPaging: false,
            headerStyle: {
                backgroundColor: '#1890ff',
                color: '#ffffff',
            },
            maxBodyHeight: '190px',
            minBodyHeight: '190px',
            pageSize: 10,
            pageSizeOptions: [5, 10, 25],
            paginationType: 'normal',
            rowStyle: handleAssetRowStyle,
            search: false,
            toolbar: false,
            searchFieldAlignment: 'left',
            showTitle: false,
        };
    };

    const handleAddModalOpen = () => {
        setIsAddModalVisible(true);
    };

    const renderActions = () => {
        return [
            {
                icon: 'edit',
                iconProps: { style: { color: '#1890ff' } },
                tooltip: 'Assign Group',
                isFreeAction: true,
                onClick: handleAddModalOpen,
            },
        ];
    };

    const fetchGroupData = product_id => {
        dispatch(fetchProductGroupData(product_id));
    };

    const onGroupChange = async () => {
        await axios.post(
            '/api/product_info_group',
            { product_id: products.selected_product_item.id, groups: products.product_group },
            await checkTokenExpire(),
        );
        dispatch(fetchProductGroupData(products.selected_product_item.id));
    };

    const onCancelModal = () => {
        setIsAddModalVisible(false);
    };

    return (
        <>
            <div>
                <MaterialTable
                    actions={renderActions()}
                    columns={getGroupColumns()}
                    data={products.selected_product_group}
                    localization={getGroupTableLocalization()}
                    options={getGroupTableOptions()}
                    style={tableStyle}
                    onRowClick={handleGroupRowClick}
                    components={{
                        Row: props => (
                            <MTableBodyRow
                                onDoubleClick={() => handleGroupDoubleClick(props.data.group_id)}
                                {...props}
                            />
                        ),
                    }}
                />
            </div>
            <div>
                <MaterialTable
                    columns={getColumns()}
                    data={products.selected_product_guide}
                    localization={getGuideTableLocalization()}
                    options={getGuideTableOptions()}
                    style={tableStyle}
                    components={{
                        Row: props => (
                            <MTableBodyRow
                                onDoubleClick={() => handleGuideDoubleClick(props.data.id)}
                                {...props}
                            />
                        ),
                    }}
                    onRowClick={handleGuideRowClick}
                />
            </div>
            <div>
                <MaterialTable
                    columns={getColumns()}
                    data={products.selected_product_asset}
                    localization={getAssetTableLocalization()}
                    options={getAssetTableOptions()}
                    style={tableStyle}
                    components={{
                        Row: props => (
                            <MTableBodyRow
                                onDoubleClick={() => handleAssetDoubleClick(props.data.id)}
                                {...props}
                            />
                        ),
                    }}
                    onRowClick={handleAssetRowClick}
                />
            </div>
            <AssignGroupModal
                visible={isAddModalVisible}
                onCancel={onCancelModal}
                onGroupChange={onGroupChange}
                handleGroupPath={null}
                item={products.product_group}
                onFetchGroup={fetchGroupData}
                onResetGroup={null}
                onChangeGroup={data => dispatch(changeProductGroup(data))}
                modalType="product"
            />
        </>
    );
};

export default GroupManagementTable;
