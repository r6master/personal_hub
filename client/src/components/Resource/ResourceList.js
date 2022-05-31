import React from 'react';
import './Style/Resource.css';
import { Stack } from '@mui/material';
import ResourceTable from './ResourceTable';
import ResourceDetailCard from './ResourceDetailCard';
import styles from './Style/Resource.module.css';
import { Tabs } from '@mui/material';
import { Tab } from '@mui/material';
import { useState } from 'react';
import Table from '../Common/Table/Table';
import { fetchResourceData, fetchResourceList } from '../../actions';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import SearchBox from '../Common/ETC/SearchBox';
import ViewMode from '../Common/Button/ViewMode';
import AddResourceModal from '../Modals/AddResourceModal';
import { IconButton } from '@mui/material';
import { Add } from '@mui/icons-material';
import { useRef } from 'react';

const ResourceList = () => {
    const dispatch = useDispatch();
    const history = useHistory();

    // Table related states
    const [type, setType] = useState('model');
    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [viewMode, setViewMode] = useState('listView');
    const [searchKeyword, setSearchKeyword] = useState('');

    // Add modal related states
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [attach, setAttach] = useState([]);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const formRef = useRef();

    const TABLABEL = [
        { label: 'Model', key: 'model' },
        { label: 'Video', key: 'video' },
        { label: 'Image', key: 'image' },
        { label: 'Audio', key: 'audio' },
        { label: 'PDF', key: 'pdf' },
    ];

    const COLUMNS = [
        {
            id: 'title',
            label: 'TITLE',
            minWidth: 300,
            maxWidth: 300,
            width: '15%',
            align: 'left',
        },
        {
            id: 'description',
            label: 'DESCRIPTION',
            minWidth: 150,
            maxWidth: 150,
            width: '15%',
            align: 'center',
        },
        {
            id: 'creator',
            label: 'CREATOR',
            maxWidth: 120,
            minWidth: 120,
            align: 'center',
        },
        {
            id: 'size',
            label: 'SIZE',
            maxWidth: 120,
            minWidth: 120,
            align: 'center',
        },
        {
            id: 'download_count',
            label: 'DOWNLOADS',
            maxWidth: 150,
            minWidth: 150,
            align: 'center',
        },
        {
            id: 'like_count',
            label: 'LIKES',
            maxWidth: 100,
            minWidth: 100,
            align: 'center',
        },
        {
            id: 'comment_count',
            label: 'COMMENTS',
            maxWidth: 100,
            minWidth: 100,
            align: 'center',
        },
    ];

    useEffect(() => {
        handleTableDataFetch();
    }, []);

    useEffect(() => {
        handleTableDataFetch({ limit: rowsPerPage });
    }, [type]);

    useEffect(() => {
        if (page !== 0) {
            handleTableDataFetch();
        }
    }, [page]);

    const handleTypeChange = (event, newValue) => {
        setType(newValue);
        setPage(0);
    };

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleSearch = async keyword => {
        setPage(0);
        setSearchKeyword(keyword);
        handleTableDataFetch({ keyword, limit: rowsPerPage });
    };

    const handleCancelSearch = async () => {
        handleTableDataFetch({ limit: rowsPerPage });
    };

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    const handleRowsPerPageChange = async event => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
        await handleTableDataFetch({ keyword: searchKeyword });
    };

    const handleRowClick = async (e, dataId) => {
        if (selectedRow === dataId) return;
        await dispatch(fetchResourceData(dataId));
        setSelectedRow(dataId);
    };

    const handleDoubleClick = (id, type) => {
        history.push(`/resource/view/id=${id}&type=${type}`);
    };

    const handleTableDataFetch = async ({
        keyword = null,
        limit = data ? data.totalCount : rowsPerPage,
    } = {}) => {
        const request = await dispatch(
            fetchResourceList({
                type,
                keyword,
                page: 0,
                limit,
            }),
        );
        console.log('data ', request);
        setData({
            data: request.resources,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };

    // Modal Related Functions //
    const handleAttachChange = attach => {
        setAttach(attach);
    };
    const handleAttachReset = attach => {
        setAttach([]);
    };

    const handleThumbnailChange = file => {
        const { originFileObj } = file[0];
        setThumbnailFile(originFileObj);
    };

    const handleThumbnailReset = () => {
        setThumbnailFile(null);
    };

    const handleModalVisibility = () => {
        setIsAddModalVisible(!isAddModalVisible);
    };

    const handleFormSubmit = () => {
        const { form } = formRef.current.props;

        form.validateFields((err, value) => {
            console.log(value);
        });
    };

    // const resourceFormRef = formRef => (formRef = formRef);

    return (
        <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
            <div className="TableContainer">
                <Tabs value={type} onChange={handleTypeChange}>
                    {TABLABEL.map(label => {
                        return <Tab label={label.label} value={label.key} key={label.key} />;
                    })}
                </Tabs>
                <div className="TableToolBar">
                    <SearchBox onKeyPress={handleSearch} onCancel={handleCancelSearch} />
                    <div className="ToolBarRight">
                        <ViewMode viewMode={viewMode} onClick={handleViewModeClick} />
                        <IconButton onClick={handleModalVisibility}>
                            <Add />
                        </IconButton>
                    </div>
                </div>
                {/* <ResourceTable height="69vh" /> */}
                {data && (
                    <Table
                        tableData={data}
                        columnList={COLUMNS}
                        actions={true}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                        onRowClick={handleRowClick}
                        onDoubleClick={handleDoubleClick}
                        selectedRow={selectedRow}
                        page={page}
                        rowsPerPage={rowsPerPage}
                    />
                )}
            </div>
            <div className={styles.DetailCardHeight}>
                <ResourceDetailCard />
            </div>
            {isAddModalVisible && (
                <AddResourceModal
                    attach={attach}
                    isSubmitting={isSubmitting}
                    isVisible={isAddModalVisible}
                    onAttachChange={handleAttachChange}
                    onAttachReset={handleAttachReset}
                    onFormSubmit={handleFormSubmit}
                    onResourceModalOpen={handleModalVisibility}
                    onResourceModalClose={handleModalVisibility}
                    onThumbnailChange={handleThumbnailChange}
                    onThumbnailReset={handleThumbnailReset}
                    resourceType={type}
                    wrappedComponentRef={formRef}
                />
            )}
        </Stack>
    );
};

export default ResourceList;
