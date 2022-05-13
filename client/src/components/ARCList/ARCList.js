import React, { useState, useRef, useEffect } from 'react';
import ARCDetailCard from './ARCDetailCard';
import styles from './ARCList.module.css';
import { Stack } from '@mui/material';
import Table from '../Common/Table/Table';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGuideData, fetchGuideList, resetGuideData } from '../../actions';
import { useHistory } from 'react-router';
import SearchBox from '../Common/ETC/SearchBox';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';
import ViewMode from '../Common/Button/ViewMode';
import './style/ARC.css';
import { useMemo } from 'react';

// import Loader from '../Loader';
// import ARCCard from './ARCCard';

const ARCList = () => {
    const columnList = [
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

    const dispatch = useDispatch();
    const history = useHistory();
    const guides = useSelector(state => state.guides);
    const guide = useSelector(state => state.guide);
    const privacy_level = useSelector(state => state.privacy_level);

    const CONTENT_TYPE = [
        { type: 'null', name: 'All' },
        { type: privacy_level.public, name: 'PUBLIC' },
        { type: privacy_level.company, name: 'COMPANY' },
        { type: privacy_level.group, name: 'GROUP' },
        { type: privacy_level.private, name: 'PRIVATE' },
    ];

    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [privacyLevel, setPrivacyLevel] = useState(CONTENT_TYPE[0].type);
    const [viewMode, setViewMode] = useState('cardView');

    useEffect(() => {
        handleTableDataFetch();
    }, []);

    // const initialData = useMemo(async () => {
    //     const request = await dispatch(
    //         fetchGuideList({
    //             type: '3da',
    //             privacy_level: privacyLevel,
    //             keyword: null,
    //             page: 0,
    //             limit: data ? data.totalCount : rowsPerPage,
    //         }),
    //     );

    //     return {
    //         data: request.guides,
    //         page: parseInt(request.page),
    //         limit: parseInt(request.limit),
    //         totalCount: parseInt(request.total_count),
    //     };
    // }, []);

    useEffect(async () => {
        if (guides.is_deleted) {
            handleTableDataFetch();
        }
    }, [guides.is_deleted]);

    useEffect(async () => {
        // if (guide.data.is_liked) {
        handleTableDataFetch();
        // }
    }, [guide.data.is_liked]);

    useEffect(async () => {
        if (page !== 0) {
            handleTableDataFetch();
        }
    }, [page]);

    const handleTableDataFetch = async (keyword = null) => {
        const request = await dispatch(
            fetchGuideList({
                type: '3da',
                privacy_level: privacyLevel,
                keyword: keyword,
                page: 0,
                limit: data ? data.totalCount : rowsPerPage,
            }),
        );

        setData({
            data: request.guides,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = async event => {
        setRowsPerPage(parseInt(event.target.value, 10));
        await handleTableDataFetch();
        setPage(0);
    };

    const handleRowClick = async (e, dataId) => {
        if (selectedRow === dataId) return;
        await dispatch(fetchGuideData(dataId));
        setSelectedRow(dataId);
    };

    const handleDoubleClick = id => {
        history.push(`/3da/view/${id}`);
    };

    const onKeyPress = async keyword => {
        setPage(0);
        handleTableDataFetch(keyword);
    };

    const handleCancel = async () => {
        const request = await dispatch(
            fetchGuideList({
                type: '3da',
                privacy_level: privacyLevel,
                keyword: null,
                page: 0,
                limit: rowsPerPage,
            }),
        );

        setData({
            data: request.guides,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };

    const handlePrivacyLevel = (optionType, value) => {
        setPrivacyLevel({
            [optionType]: value,
        });
    };

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    return (
        <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
            <div className={styles.TableContainer}>
                <div className="TableToolBar">
                    <SearchBox onKeyPress={onKeyPress} onCancel={handleCancel} />
                    <div className="ToolBarRight">
                        <SelectBaseFrame
                            title="ALL"
                            width="160px"
                            height="2.25rem"
                            item={CONTENT_TYPE}
                            optionType={'privacy_level'}
                            onClick={handlePrivacyLevel}
                            activateOption={privacyLevel}
                        />
                        <ViewMode viewMode={viewMode} onClick={handleViewModeClick} />
                    </div>
                </div>

                {data && (
                    <Table
                        tableData={data}
                        onRowClick={handleRowClick}
                        onDoubleClick={handleDoubleClick}
                        selectedRow={selectedRow}
                        columnList={columnList}
                        actions={true}
                        page={page}
                        onPageChange={handleChangePage}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                )}
            </div>
            <div className={styles.DetailCardHeight}>
                <ARCDetailCard />
            </div>
        </Stack>
    );
};

export default ARCList;
