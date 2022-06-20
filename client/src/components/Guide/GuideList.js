import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
// import GuideTable from './GuideTable';

import styles from './Style/Guide.module.css';
import { Stack } from '@mui/material';

import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import BaseFrame from '../Common/SelectBox/BaseFrame';
import { fetchGuideData, fetchGuideList, resetGuideData, resetGuideList } from '../../actions';
import * as types from './type';
import DetailCardContainer from '../Common/DetailCard/DetailCardContainer';
import GuideDetailContent from './GuideDetailContent';
import ViewMode from '../Common/Button/ViewMode';
import CardView from '../Common/Card/CardView';

const columns = [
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
        id: 'version',
        label: 'VERSION',
        maxWidth: 150,
        minWidth: 150,
        align: 'center',
    },
    {
        id: 'privacy_level',
        label: 'PRIVACY LEVEL',
        maxWidth: 200,
        minWidth: 200,
        align: 'center',
    },
];

const GuideList = () => {
    const history = useHistory();
    const dispatch = useDispatch();
    const guides = useSelector(state => state.guides);
    const guide = useSelector(state => state.guide);

    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [selectedValues, setSelectedValues] = useState({
        privacy_level: types.PRIVACY_LEVEL[0].type,
        type: types.GUIDE_TYPE[0].type,
    });
    const [isDetailContent, setIsDetailContent] = useState(false);
    const [viewMode, setViewMode] = useState('listView');

    useEffect(() => {
        handleTableDataFetch();
    }, []);

    useEffect(() => {
        if (guides.is_deleted) {
            handleTableDataFetch();
        }
    }, [guides.is_deleted]);

    useEffect(() => {
        if (page !== 0) {
            handleTableDataFetch();
        }
    }, [page]);

    useEffect(() => {
        return () => {
            dispatch(resetGuideData());
        };
    }, []);

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    const handleKeyPress = keyword => {
        setPage(0);
        handleTableDataFetch({ keyword, limit: rowsPerPage });
    };

    const handleCancel = () => {
        handleTableDataFetch({ limit: rowsPerPage });
    };

    const handleDropboxClick = (optionType, value) => {
        setSelectedValues({
            ...selectedValues,
            [optionType]: value,
        });
        handleTableDataFetch({ [optionType]: value, limit: rowsPerPage });
        setPage(0);
    };

    const handleCardClick = async (_e, dataId) => {
        if (selectedRow === dataId) return;
        console.log(dataId);
        await dispatch(fetchGuideData(dataId));
        setIsDetailContent(true);
        setSelectedRow(dataId);
    };

    const onRowSelect = index => {
        setSelectedRow(index);
    };

    const handleRowClick = (_e, dataId) => {
        if (selectedRow === dataId) return;
        setIsDetailContent(true);
        onRowSelect(dataId);
        dispatch(fetchGuideData(dataId));
    };

    const handleDoubleClick = id => history.push(`/guide/view/${id}`);

    const handlePageChange = (e, newPage) => setPage(newPage);

    const handleRowsPerPageChange = e => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPage(0);
        handleTableDataFetch();
    };

    const handleTableDataFetch = async ({
        type = selectedValues.type,
        privacy_level = selectedValues.privacy_level,
        keyword = null,
        limit = data ? data.totalCount : rowsPerPage,
    } = {}) => {
        const request = await dispatch(
            fetchGuideList({
                type,
                privacy_level,
                keyword,
                page: 0,
                limit,
            }),
        );

        resetGuideData();
        setSelectedRow(null);

        setData({
            data: request.guides,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };
    return (
        <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
            <div className={styles.TableContainer}>
                <>
                    <div className={styles.TableToolBar}>
                        <SearchBox onKeyPress={handleKeyPress} onCancel={handleCancel} />
                        <div className={styles.SelectBoxes}>
                            <BaseFrame
                                title="ALL"
                                width="160px"
                                item={types.PRIVACY_LEVEL}
                                optionType={'privacy_level'}
                                onClick={handleDropboxClick}
                                activateOption={selectedValues.privacy_level}
                            />
                            <BaseFrame
                                title="ALL"
                                width="160px"
                                item={types.GUIDE_TYPE}
                                optionType={'type'}
                                onClick={handleDropboxClick}
                                activateOption={selectedValues.type}
                            />
                            <ViewMode viewMode={viewMode} onClick={handleViewModeClick} />
                        </div>
                    </div>
                    {data &&
                        (viewMode === 'listView' ? (
                            <Table
                                columnList={columns}
                                tableData={data}
                                onRowClick={handleRowClick}
                                onDoubleClick={handleDoubleClick}
                                onPageChange={handlePageChange}
                                onRowsPerPageChange={handleRowsPerPageChange}
                                selectedRow={selectedRow}
                                page={page}
                                rowsPerPage={rowsPerPage}
                            />
                        ) : (
                            <CardView
                                cardData={data}
                                page={page}
                                selectedCard={selectedRow}
                                rowsPerPage={rowsPerPage}
                                onClick={handleCardClick}
                                onPageChange={handlePageChange}
                                onRowsPerPageChange={handleRowsPerPageChange}
                            />
                        ))}
                </>
            </div>
            <div className={styles.DetailCardHeight}>
                <DetailCardContainer title={'Detail'} isContent={isDetailContent}>
                    <GuideDetailContent />
                </DetailCardContainer>
            </div>
        </Stack>
    );
};

export default GuideList;
