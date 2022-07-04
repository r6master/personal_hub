import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';

import styles from './Style/Guide.module.css';
import { Stack } from '@mui/material';

import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import BaseFrame from '../Common/SelectBox/BaseFrame';
import { fetchGuideData, fetchGuideList, resetGuideData, resetGuideList } from '../../actions';
import * as types from './type';
import DetailCardContainer from '../Common/Card/DetailCardContainer';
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

    const [data, setData] = useState(null);
    const [searchKeyword, setSearchKeyword] = useState('');
    // const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [selectedValues, setSelectedValues] = useState({
        privacy_level: types.PRIVACY_LEVEL[0].type,
        type: types.GUIDE_TYPE[0].type,
    });
    const [pageParam, setPageParam] = useState({
        limit: 10,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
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

    // useEffect(() => {
    //     if (page !== 0) {
    //         handleTableDataFetch();
    //     }
    // }, [page]);

    useEffect(() => {
        return () => {
            dispatch(resetGuideData());
        };
    }, []);

    const initParam = () => {
        let paramPage = {
            ...pageParam,
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
        };

        setPageParam(paramPage);

        return { paramPage };
    };

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    const handleKeyPress = keyword => {
        // setPage(0);
        setPageParam({ ...pageParam, currentPage: 0 });
        handleTableDataFetch({ keyword });
    };

    const handleCancel = () => {
        handleTableDataFetch();
    };

    const handleDropboxClick = (optionType, value) => {
        setSelectedValues({
            ...selectedValues,
            [optionType]: value,
        });
        handleTableDataFetch({ [optionType]: value });
        setPageParam({ ...pageParam, currentPage: 0 });
    };

    const handleCardClick = async (_e, dataId) => {
        if (selectedRow === dataId) return;
        await dispatch(fetchGuideData(dataId));
        setIsDetailContent(true);
        setSelectedRow(dataId);
    };

    const onRowSelect = index => {
        setSelectedRow(index);
    };

    const handleRowClick = (_e, data) => {
        if (selectedRow === data.id) return;
        setIsDetailContent(true);
        onRowSelect(data.id);
        dispatch(fetchGuideData(data.id));
    };

    const handleDoubleClick = id => history.push(`/guide/view/${id}`);

    const handlePageChange = newPage => {
        let result = {
            ...pageParam,
            currentPage: newPage,
        };
        handleTableDataFetch({ pageParam: result });
        setPageParam(result);
    };

    const handleRowsPerPageChange = e => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPageParam({ ...pageParam, currentPage: 0 });
        handleTableDataFetch();
    };

    const handleTableDataFetch = async ({
        type = selectedValues.type,
        privacy_level = selectedValues.privacy_level,
        keyword = null,
        pageParam = {
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
            limit: 10,
        },
    } = {}) => {
        const request = await dispatch(
            fetchGuideList({
                type,
                privacy_level,
                keyword,
                // page: pageParam.currentPage,
                page: 0,
                limit: null,
            }),
        );
        console.log(request);
        resetGuideData();
        setSelectedRow(null);
        setData({
            data: request.guides,
            totalCount: parseInt(request.total_count),
        });
        setPageParam({
            limit: request.limit,
            totalCount: request.total_count,
            totalPage: Math.ceil(request.total_count / parseInt(request.limit)),
            currentPage: parseInt(request.page),
        });
    };

    const handleKeywordChange = keyword => {
        setSearchKeyword(keyword);
    };

    return (
        <Stack
            direction="row"
            justifyContent="flex-start"
            alignItems="flex-start"
            spacing={2}
            sx={{ height: '100%' }}
        >
            <div className={styles.TableContainer}>
                <>
                    <div className={styles.TableToolBar}>
                        <SearchBox
                            onKeyPress={handleKeyPress}
                            onCancel={handleCancel}
                            searchType="guide"
                            keyword={searchKeyword}
                            onChangeKeyword={handleKeywordChange}
                        />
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
                                data={data.data}
                                onRowClick={handleRowClick}
                                onDoubleClick={handleDoubleClick}
                                onPageChange={handlePageChange}
                                onRowsPerPageChange={handleRowsPerPageChange}
                                selectedRow={selectedRow}
                                page={pageParam}
                                rowsPerPage={rowsPerPage}
                            />
                        ) : (
                            <CardView
                                data={data.data}
                                page={pageParam}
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
