import * as React from 'react';
import '../Style/Company.css';
import { useDispatch, useSelector } from 'react-redux';
import SearchBox from '../../Common/ETC/SearchBox';
import axios from 'axios';
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import * as types from './types';
import { authorizeRequest } from '../../../utils/token';
import { setUsers, resetUsers } from '../../../actions';

const CompanyList = () => {
    const dispatch = useDispatch();
    const companies = useSelector(state => state.companies.companies);
    const [keyword, setKeyword] = React.useState('');
    const [selectedRow, setSelectedRow] = React.useState('');
    const [searchParam, setSearchParam] = React.useState({
        keyword: null,
        sort_key: 'name',
        sort_order: 'DESC',
    });
    const [pageParam, setPageParam] = React.useState({
        limit: 8,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });

    const fetchUsers = async (paramSearch, paramPage) => {
        const request = await axios.get(
            `/api/companies`,
            {
                params: {
                    keyword: paramSearch.keyword,
                    sort_key: paramSearch.name,
                    sort_order: paramSearch.sort_order,
                    page: paramPage.currentPage,
                    limit: paramPage.limit,
                },
            },
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(resetUsers());
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / parseInt(result.limit)),
                currentPage: parseInt(result.page),
            });
            dispatch(setUsers(result.users));
        }
    };

    const initParam = () => {
        let paramSearch = {
            ...searchParam,
            keyword: null,
            sort_key: 'time_create',
            sort_order: 'DESC',
        };
        let paramPage = {
            ...pageParam,
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
        };
        setSearchParam(paramSearch);
        setPageParam(paramPage);

        return { paramSearch, paramPage };
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleSearchList = async value => {
        let searchOption = searchParam;
        let searchPageOption = pageParam;
        if (value === '') {
            searchOption = initParam().paramSearch;
            searchPageOption = initParam().paramPage;
        }
        setKeyword(value);
        searchOption = {
            ...searchOption,
            keyword: value === '' ? null : value,
        };
        searchPageOption = {
            ...searchPageOption,
            currentPage: 0,
        };

        setSearchParam(searchOption);
        setPageParam(searchPageOption);

        await fetchUsers(searchOption, searchPageOption);
    };

    const handleRowClick = async (e, data) => {};

    const handleDoubleClick = id => {};

    const handleChangePage = value => {};

    const handleChangeSort = (sortKey, sortOrder) => {
        let paramSearch = {
            ...searchParam,
            sort_key: sortKey === 'creator' ? 'first_name' : sortKey,
            sort_order: sortOrder,
        };
        //fetchResources(paramSearch, pageParam);
        setSearchParam(paramSearch);
    };

    return (
        <div className="CompanyContainer">
            <div className="H8 CompanyLabel">
                <label>Company : 5</label>
                <div className="SearchContainer">
                    <div className="OptionFrame">
                        <SearchBox
                            width="15.54rem"
                            height="2.5rem"
                            isDetailSearchOption={false}
                            isDetailSearchWindow={false}
                            searchType={'Company'}
                            onKeyPress={handleSearchList}
                            onSearchList={null}
                            searchList={[]}
                            keyword={keyword}
                            onChangeKeyword={handleChangeKeyword}
                            detailSearchComponent={null}
                            onDetailSearchCancel={null}
                            onDetailSearchClick={null}
                        />
                    </div>
                </div>
                {companies && (
                    <TableContainer>
                        <Table sx={{ minWidth: 650 }} aria-label="simple table">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell align="left">Plan</TableCell>
                                    <TableCell align="left">Manager</TableCell>
                                    <TableCell align="right">Users</TableCell>
                                    <TableCell align="left">Period</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {/* {users.length > 0 &&
                                    users.map(row => (
                                        <TableRow
                                            key={row.first_name}
                                            sx={{
                                                '&:last-child td, &:last-child th': { border: 0 },
                                            }}
                                        >
                                            <TableCell component="th" scope="row">
                                                <div className="UserTitleContainer">
                                                    <UserAvatar user={row} />
                                                    <div className="UserTitle">
                                                        <label className="Body14">
                                                            {row.first_name + ' ' + row.last_name}
                                                        </label>
                                                        <label className="Body12">
                                                            {row.email}
                                                        </label>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell align="left">
                                                {row.time_access && (
                                                    <>
                                                        {getLocalTime(row.time_access).fullDate}
                                                        <QuestionButton
                                                            color="#3E7BFA"
                                                            onClick={() => {
                                                                setUser(row);
                                                                handleAccessLogOpen();
                                                                return;
                                                            }}
                                                        />
                                                    </>
                                                )}
                                            </TableCell>
                                            <TableCell align="left">{row.status}</TableCell>
                                            <TableCell align="left">
                                                <div className="MoreOption">
                                                    <MoreOption
                                                        onClick={() => {
                                                            setUser(row);
                                                            handleFilterOpenClick();
                                                        }}
                                                    />
                                                    {user && user.id === row.id && isMoreOption && (
                                                        <div
                                                            className={
                                                                isMoreOption
                                                                    ? 'OptionDropDown'
                                                                    : 'OptionDropDownNone'
                                                            }
                                                        >
                                                            <div
                                                                className="DropBox"
                                                                onMouseLeave={handleFilterOpenClick}
                                                            >
                                                                {renderMoreOption(user)}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))} */}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </div>
        </div>
    );
};

export default CompanyList;
