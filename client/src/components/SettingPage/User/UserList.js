import * as React from 'react';
import '../Style/User.css';
import CompanyFilterDropdown from '../../Common/SelectBox/CompanyFilterDropdown';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompanyList, setUsers, resetUsers } from '../../../actions';
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Avatar } from '@mui/material';
import SearchBox from '../../Common/ETC/SearchBox';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import * as constants from './UserConstant';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import Pagination from '../../Common/ETC/Pagination';
import { randomColor } from '../../../utils/randomValue';

const Lobby = () => {
    const companies = useSelector(state => state.companies.data);
    const current_user = useSelector(state => state.current_user.data);
    const users = useSelector(state => state.users.users);
    const dispatch = useDispatch();
    const [keyword, setKeyword] = React.useState('');
    const [searchParam, setSearchParam] = React.useState({
        company_id: null,
        status: constants.userStatus[0],
        keyword: null,
        sort_key: 'time_create',
        sort_order: 'DESC',
    });
    const [pageParam, setPageParam] = React.useState({
        limit: 8,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });

    React.useEffect(async () => {
        await dispatch(fetchCompanyList());
    }, []);

    React.useEffect(async () => {
        if (companies.length === 0) return;
        let searchOption = { ...searchParam, company_id: companies[0].id };
        fetchUsers(searchOption, pageParam);
        setSearchParam(searchOption);
    }, [companies]);

    const initParam = () => {
        let paramSearch = {
            user_id: null,
            company_id: null,
            status: constants.userStatus[0],
            keyword: null,
            sort_key: 'time_create',
            sort_order: 'DESC',
        }
        let paramPage = {
            limit: 8,
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
        }
        setSearchParam(paramSearch);
        setPageParam(paramPage);

        return{paramSearch, paramPage}
    };

    const handleSelect = element => {
        dispatch(resetUsers());
        let searchOption = { ...searchParam, company_id: element.id };
        fetchUsers(searchOption, pageParam);
        setSearchParam(searchOption);
    };

    const handleSelectStatus = (prop, element) => {
        dispatch(resetUsers());
        let searchOption = { ...searchParam, status: element };
        fetchUsers(searchOption, pageParam);
        setSearchParam(searchOption);
    };

    const fetchUsers = async (paramSearch, paramPage) => {
        const request = await axios.get(
            `/api/company_user?company_id=${paramSearch.company_id}&status=${paramSearch.status.type}&keyword=${paramSearch.keyword}&sort_key=${paramSearch.sort_key}&sort_order=${paramSearch.sort_order}&page=${paramPage.currentPage}&limit=${paramPage.limit}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / result.limit),
                currentPage: parseInt(result.page),
            });
            dispatch(setUsers(result.users));
        } else {
        }
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        dispatch(resetUsers());
        fetchUsers(searchParam, result);
        setPageParam(result);
    };

    const handleSearchList = async value => {
        let searchOption = searchParam;
        let searchPageOption = pageParam;
        if(value === ''){
           searchOption = initParam().paramSearch;
           searchPageOption = initParam().paramPage;
        }
        setKeyword(value);
        searchOption = {
            ...searchOption,
            keyword: value,
        };
        searchPageOption = {
            ...searchPageOption,
            limit: 5,
            currentPage: 0,
        };

        await fetchUsers(searchOption, searchPageOption);
    };

    const handleSearch = prop => value => {
        // if(value === null) initParam();

        // let searchOption = {
        //     ...searchParam,
        //     keyword: value,
        // };
        
        // setSearchParam(searchOption);
        // fetchUsers(searchOption, pageParam);
    };

    return (
        <>
            <div className="UserContainer">
                {current_user.is_system_admin && companies.length > 0 && (
                    <CompanyFilterDropdown data={companies} onChange={handleSelect} />
                )}
                <div className="H8 UserLabel">
                    <label>User : {pageParam.totalCount} (limit : 300)</label>
                </div>
                <div className="SearchContainer">
                    <div className="OptionFrame">
                        <SearchBox
                            width="15.54rem"
                            height="2.5rem"
                            isDetailSearchOption={false}
                            isDetailSearchWindow={false}
                            searchType={'User'}
                            onKeyPress={handleSearch('keyword')}
                            onSearchList={handleSearchList}
                            searchList={[]}
                            keyword={keyword}
                            onChangeKeyword={handleChangeKeyword}
                            detailSearchComponent={null}
                            onDetailSearchCancel={null}
                            onDetailSearchClick={null}
                        />
                    </div>
                    <div className="OptionFrame">
                        <SelectBaseFrame
                            title="Content Type"
                            width="160px"
                            height="2.25rem"
                            item={constants.userStatus}
                            icon={null}
                            onClick={handleSelectStatus}
                            optionType="status"
                            activateOption={searchParam.status}
                        />
                    </div>
                </div>

                <TableContainer>
                    <Table sx={{ minWidth: 650 }} aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <TableCell>User</TableCell>
                                <TableCell align="left">Last Activity</TableCell>
                                <TableCell align="left">Status</TableCell>
                                <TableCell align="left"></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.length > 0 &&
                                users.map(row => (
                                    <TableRow
                                        key={row.first_name}
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                        <TableCell component="th" scope="row">
                                            {row.first_name + row.last_name}
                                        </TableCell>
                                        <TableCell align="right">{row.last_activity}</TableCell>
                                        <TableCell align="right">{row.status}</TableCell>
                                        <TableCell align="right">
                                            <button></button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Pagination page={pageParam} onChangePage={handleChangePage} />
            </div>
        </>
    );
};

export default Lobby;
