import React, { useState, useEffect } from 'react';
import styles from './ARCList.module.css';
import { Stack, Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';
import ViewMode from '../Common/Button/ViewMode';
import CardView from '../Common/Card/CardView';
import DetailCardContainer from '../Common/Card/DetailCardContainer';
import ARCDetailContent from './ARCDetailContent';
import { PRIVACY_LEVEL } from './type';
import {
    fetchGuideData,
    fetchGuideList,
    likeArc,
    resetGuideData,
    resetGuideLike,
    resetGuideList,
    setUsers,
    unlikeArc,
} from '../../actions';
import {
    ThumbUpAlt as ThumbUpAltIcon,
    ThumbUpOffAlt as ThumbUpOffAltIcon,
    Download as DownloadIcon,
    ChatBubble as ChatBubbleIcon,
} from '@mui/icons-material';
import './Styles/ARC.css';
import MenuIcon from './MenuIcon';
import Axios from 'axios';
import { checkTokenExpire } from '../../utils/auth';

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
    const isGuidesDeleted = useSelector(state => state.guides.is_deleted);
    const isGuidesUpdated = useSelector(state => state.guides.is_updated);
    const guideID = useSelector(state => state.guide.data.id);
    const currentUserId = useSelector(state => state.current_user.data.id);

    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [searchKeyword, setSearchKeyword] = useState('');
    const [privacyLevel, setPrivacyLevel] = useState({
        privacy_level: 'null',
    });
    const [viewMode, setViewMode] = useState('listView');

    const [pageParam, setPageParam] = useState({
        limit: 10,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });

    useEffect(() => {
        handleTableDataFetch();
    }, []);

    useEffect(() => {
        if (isGuidesDeleted) {
            handleTableDataFetch();
        }
    }, [isGuidesDeleted]);

    useEffect(() => {
        if (isGuidesUpdated) {
            handleTableDataFetch();
        }
    }, [isGuidesUpdated]);

    useEffect(() => {
        if (page !== 0) {
            handleTableDataFetch();
        }
    }, [page]);

    useEffect(() => {
        return () => {
            dispatch(resetGuideData());
            dispatch(resetGuideList());
            dispatch(resetGuideLike());
        };
    }, []);

    const handleTableDataFetch = async ({
        privacy_level = privacyLevel.privacy_level,
        keyword = null,
    } = {}) => {
        const request = await dispatch(
            fetchGuideList({
                type: '3da',
                privacy_level,
                keyword,
                page: 0,
                limit: null,
            }),
        );
        console.log('req', request);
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

    const fetchContentAccess = async (contentType, contentID) => {
        const request = await Axios.get(
            `/api/contents_additional_access?type=${contentType}&content_id=${contentID}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setUsers(result.users));
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = async event => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
        await handleTableDataFetch({ keyword: searchKeyword });
    };

    const handleRowClick = async (e, data) => {
        if (selectedRow === data.id) return;
        await dispatch(fetchGuideData(data.id));
        fetchContentAccess(data.type, data.id);
        setSelectedRow(data.id);
    };

    const handleDoubleClick = id => history.push(`/3da/view/${id}`);

    const handleSearch = async keyword => {
        setPage(0);
        setSearchKeyword(keyword);
        handleTableDataFetch({ keyword });
    };

    const handleCancel = async () => {
        handleTableDataFetch();
    };

    const handlePrivacyLevel = (optionType, value) => {
        setPrivacyLevel({
            [optionType]: value,
        });

        handleTableDataFetch({ privacy_level: value });
        setPage(0);
    };

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    const handleCardClick = async (_e, dataId) => {
        if (selectedRow === dataId) return;
        await dispatch(fetchGuideData(dataId));
        setSelectedRow(dataId);
    };

    const renderCardActions = cardData => {
        const { download_count, like_count, comment_count, id, is_liked } = cardData;

        return (
            <>
                <Button variant="text" startIcon={<DownloadIcon />}>
                    {download_count}
                </Button>
                {is_liked ? (
                    <Button
                        variant="text"
                        startIcon={<ThumbUpAltIcon />}
                        onClick={async () => {
                            await dispatch(
                                unlikeArc({
                                    guide_id: id,
                                    user_id: currentUserId,
                                }),
                            );
                            await dispatch(resetGuideLike());
                            handleTableDataFetch();
                        }}
                    >
                        {like_count}
                    </Button>
                ) : (
                    <Button
                        variant="text"
                        startIcon={<ThumbUpOffAltIcon />}
                        onClick={async () => {
                            await dispatch(
                                likeArc({
                                    guide_id: id,
                                    user_id: currentUserId,
                                }),
                            );
                            await dispatch(resetGuideLike());
                            handleTableDataFetch();
                        }}
                    >
                        {like_count}
                    </Button>
                )}
                <Button
                    variant="text"
                    startIcon={<ChatBubbleIcon />}
                    onClick={() => history.push(`/3da/view/${id}?show_comments=true`)}
                >
                    {comment_count}
                </Button>
            </>
        );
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
                <div className="TableToolBar">
                    <SearchBox
                        onKeyPress={handleSearch}
                        onCancel={handleCancel}
                        searchType="content"
                        keyword={searchKeyword}
                        onChangeKeyword={handleKeywordChange}
                    />
                    <div className="ToolBarRight">
                        {PRIVACY_LEVEL[1].type && (
                            <SelectBaseFrame
                                title="ALL"
                                width="130px"
                                // item={CONTENT_TYPE(privacy_level)}
                                item={PRIVACY_LEVEL}
                                onClick={handlePrivacyLevel}
                                activateOption={privacyLevel.privacy_level}
                            />
                        )}
                        <ViewMode viewMode={viewMode} onClick={handleViewModeClick} />
                    </div>
                </div>

                {data &&
                    (viewMode === 'listView' ? (
                        <Table
                            data={data.data}
                            onRowClick={handleRowClick}
                            onDoubleClick={handleDoubleClick}
                            selectedRow={selectedRow}
                            columnList={columnList}
                            actions={<MenuIcon fetchLike={handleTableDataFetch} />}
                            page={pageParam}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            viewMode={viewMode}
                        />
                    ) : (
                        <CardView
                            data={data.data}
                            actions={renderCardActions}
                            onClick={handleCardClick}
                            selectedCard={selectedRow}
                            page={page}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                        />
                    ))}
            </div>
            <div className={styles.DetailCardHeight}>
                <DetailCardContainer title={'Detail'} isContent={guideID ? true : false}>
                    {<ARCDetailContent />}
                </DetailCardContainer>
            </div>
        </Stack>
    );
};

export default ARCList;
