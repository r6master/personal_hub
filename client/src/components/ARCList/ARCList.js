import React, { useState, useRef, useEffect } from 'react';
import ARCDetailCard from './ARCDetailCard';
import styles from './ARCList.module.css';
import { Stack } from '@mui/material';
import Table from '../Common/Table/Table';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGuideData, fetchGuideList, resetGuideData } from '../../actions';
import { useHistory } from 'react-router';
// import Loader from '../Loader';
// import ARCCard from './ARCCard';

const ARCList = () => {
    const titles = ['title', 'description', 'creator', 'downloads', 'likes', 'comments'];
    const dispatch = useDispatch();
    const history = useHistory();
    const [selectedRow, setSelectedRow] = useState('');
    const [privacyLevel, setPrivacyLevel] = useState('');
    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const guides = useSelector(state => state.guides);
    const guide = useSelector(state => state.guide);

    useEffect(() => {
        handleTableDataFetch();
    }, []);

    useEffect(async () => {
        if (guides.is_deleted) {
            handleTableDataFetch();
        }
    }, [guides.is_deleted]);

    useEffect(async () => {
        if (guide.data.is_liked) {
            handleTableDataFetch();
        }
    }, [guide.data.is_liked]);

    useEffect(async () => {
        if (page !== 0) {
            handleTableDataFetch();
        }
    }, [page]);

    const handleTableDataFetch = async () => {
        const request = await dispatch(
            fetchGuideList({
                type: '3da',
                privacy_level: privacyLevel,
                keyword: null,
                page: 0,
                limit: data ? data.totalCount : rowsPerPage,
                // keyword: query.search,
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

    return (
        <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
            <div className={styles.TableContainer}>
                {data && (
                    <Table
                        tableData={data}
                        onRowClick={handleRowClick}
                        onDoubleClick={handleDoubleClick}
                        selectedRow={selectedRow}
                        columnNames={titles}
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
