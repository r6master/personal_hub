import React,{useState} from 'react';
import {
    Avatar,
    Empty,

    Form,
    Select,
} from 'antd';
import MaterialTable, { MTableBodyRow } from 'material-table';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

const tableStyle = { marginBottom: '1em', boxShadow: 'none'};
const { Option } = Select;

const GroupManagementTable = () => {
    const history = useHistory();
    const dispatch = useDispatch();
    const products = useSelector(state => state.products);
    const buttons = useSelector(state => state.current_user.data.menu.buttons);
    const[selectedProductGroup, setSelectedProductGroup] = useState(null);
    const[selectedProductGuide, setSelectedProductGuide] = useState(null);
    const[selectedProductAsset, setSelectedProductAsset] = useState(null);

    const handleGuideDoubleClick = (id) => {
        history.push(`/guide/view/${id}`);
    };
    
    const handleAssetDoubleClick = (id) => {
        history.push(`/resource/view/${id}`);
    };

    const handleGroupRowStyle = (rowData) => {
        return {
          backgroundColor:
            rowData && rowData.tableData.id === selectedProductGroup
              ? '#e6f7ff'
              : '#ffffff',
          borderLeft:
            rowData && rowData.tableData.id === selectedProductGroup
              ? '0.3em solid #1890ff'
              : 'none',
        };
    }
    
    const handleGuideRowStyle = (rowData) => {
        return {
          backgroundColor:
            rowData && rowData.tableData.id === selectedProductGuide
              ? '#e6f7ff'
              : '#ffffff',
          borderLeft:
            rowData && rowData.tableData.id === selectedProductGuide
              ? '0.3em solid #1890ff'
              : 'none',
        };
    }
    
    const handleAssetRowStyle = (rowData) => {
        return {
          backgroundColor:
            rowData && rowData.tableData.id === selectedProductAsset
              ? '#e6f7ff'
              : '#ffffff',
          borderLeft:
            rowData && rowData.tableData.id === selectedProductAsset
              ? '0.3em solid #1890ff'
              : 'none',
        };
    }
    
    const handleGroupRowClick = (_e, data) => {
      if (selectedProductGroup !== data.tableData.id) {
        setSelectedProductGroup(data.tableData.id);
      }
    }
    
    const handleGuideRowClick = (_e, data) => {
      if (selectedProductGuide !== data.tableData.id) {
        setSelectedProductGuide(data.tableData.id);
      }
    }
    
    const handleAssetRowClick = (_e, data) => {
      if (selectedProductAsset !== data.tableData.id) {
        setSelectedProductAsset(data.tableData.id);
      }
    }

    const getGroupColumns = () => {
      return [
        { title: 'TITLE', field: 'title' },
        { title: 'PATH', field: 'path', searchable: false },
      ];
  }
    
    const getColumns = () => {
        return [
          { title: 'TITLE', field: 'title' },
          { title: 'TYPE', field: 'type', searchable: false },
          { title: 'CREATOR', field: 'creator', searchable: false },
        ];
    }
    
    const getGroupTableLocalization = () => {
        return {
          body: {
            emptyDataSourceMessage: (selectedProductGroup === null ||
            products.selected_product_group.length === 0) && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />,
          },
          header: { actions: '' },
        };
    }

    const getGuideTableLocalization = () => {
      return {
        body: {
          emptyDataSourceMessage: selectedProductGuide === null ||
          products.selected_product_guide.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />,
        },
        header: { actions: '' },
      };
  }

  const getAssetTableLocalization = () => {
    return {
      body: {
        emptyDataSourceMessage: selectedProductGroup === null ||
        products.selected_product_asset.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : null,
      },
      header: { actions: '' },
    };
}
    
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
        };
    }
    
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
    }
    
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
    }
    
    return(
    <div>
        <Form.Item label={'Group'}>
            <MaterialTable
            columns={getGroupColumns()}
            data={products.selected_product_group}
            localization={getGroupTableLocalization()}
            options={getGroupTableOptions()}
            style={tableStyle}
            onRowClick={handleGroupRowClick}
            />
        </Form.Item>
        <Form.Item label={'Guide'}>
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
                )
            }}
            onRowClick={handleGuideRowClick}
            />
        </Form.Item>
        <Form.Item label={'Asset'}>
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
                )
            }}
            onRowClick={handleAssetRowClick}
            />
        </Form.Item>
    </div>
  );
}

export default GroupManagementTable;