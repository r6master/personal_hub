import * as React from 'react';
import '../Style/Company.css';
import { useDispatch, useSelector } from 'react-redux';
import SearchBox from '../../Common/ETC/SearchBox';
import UserAvatar from '../../Common/ETC/UserAvatar';
import axios from 'axios';
import {
    Box,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Avatar,
    TableSortLabel,
    Tooltip,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { authorizeRequest } from '../../../utils/token';
import { setCompanies, resetCompanies } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import Pagination from '../../Common/ETC/Pagination';
import MoreOption from '../../Common/Button/MoreOption';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import AddCompanyModal from './AddCompany';
import * as types from './types';

const CompanyList = () => {
    const dispatch = useDispatch();
    const companies = useSelector(state => state.companies.companies);
    const [isMoreOption, setIsMoreOption] = React.useState(false);
    const [keyword, setKeyword] = React.useState('');
    const [isAddCompany, setIsAddCompany] = React.useState(false);
    const [selectedRow, setSelectedRow] = React.useState('');
    const [company, setCompany] = React.useState(null);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [searchParam, setSearchParam] = React.useState({
        keyword: null,
        sort_key: 'name',
        sort_order: types.ASC,
    });
    const [pageParam, setPageParam] = React.useState({
        limit: 8,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });

    React.useEffect(() => {
        fetchCompanies(searchParam, pageParam);
        // setSearchParam(searchOption);
        // setSearchAssignableParam({ ...searchAssignableParam, company_id: company_id });
    }, []);

    const fetchCompanies = async (paramSearch, paramPage) => {
        const request = await axios.get(`/api/companies`, {
            params: {
                keyword: paramSearch.keyword,
                sort_key: paramSearch.sort_key,
                sort_order: paramSearch.sort_order,
                page: paramPage.currentPage,
                limit: paramPage.limit,
            },
            headers: authorizeRequest().headers,
        });
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(resetCompanies());
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / parseInt(result.limit)),
                currentPage: parseInt(result.page),
            });
            dispatch(setCompanies(result.companies));
        }
    };

    const initParam = () => {
        let paramSearch = {
            ...searchParam,
            keyword: null,
            sort_key: 'name',
            sort_order: 'asc',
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

        await fetchCompanies(searchOption, searchPageOption);
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        fetchCompanies(searchParam, result);
        setPageParam(result);
    };

    const handleMoreOptionOpenClick = value => {
        setIsMoreOption(value);
    };

    const handleFilterOpenClick = () => {
        let result = isMoreOption;
        if (isMoreOption) result = false;
        else result = true;
        setIsMoreOption(result);

        if (handleMoreOptionOpenClick !== undefined) handleMoreOptionOpenClick(result);
    };

    const handleRowClick = async (e, data) => {};

    const handleDoubleClick = id => {};

    const onChangeSort = (event, property) => {
        let paramSearch = {
            ...searchParam,
            sort_key: property,
            sort_order: searchParam.sort_order === types.ASC? types.DESC : types.ASC,
        };
        fetchCompanies(paramSearch, pageParam);
        setSearchParam(paramSearch);
    };

    const handleAddCompanyOpenClick = () => {
        let result = isAddCompany;
        if (result) {
            result = false;
        } else {
            result = true;
        }
        setIsAddCompany(result);
    };

    const renderMoreOption = user => {
        return (
            <>
                <a
                    key="CompanyInformation"
                    data-value="CompanyInformation"
                    id="CompanyInformation"
                    onClick={null}
                >
                    Information
                </a>
                <a key="DeleteCompany" data-value="DeleteCompany" id="DeleteCompany" onClick={null}>
                    Delete
                </a>
            </>
        );
    };

    const renderTableHeader = props => {
        const { columns, paramSearch } = props;

        const createSortHandler = property => event => {
            onChangeSort(event, property);
        };

        return (
            <>
                {columns.map(column => (
                    <TableCell
                        key={column.id}
                        align={column.align}
                        style={{
                            minWidth: column.minWidth,
                            maxWidth: column.maxWidth,
                            width: column.width,
                        }}
                        sortDirection={paramSearch.sort_key === column.id ? paramSearch.sort_order : false}
                    >
                        <TableSortLabel
                            active={paramSearch.sort_key === column.id}
                            direction={paramSearch.sort_key === column.id ? paramSearch.sort_order : types.ASC}
                            onClick={createSortHandler(column.id)}
                        >
                            {column.label}
                            {paramSearch.sort_key === column.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                    {paramSearch.sort_order === types.DESC ? types.DESC : types.ASC}
                                </Box>
                            ) : null}
                        </TableSortLabel>
                    </TableCell>
                ))}
            </>
        );
    };

    return (
        <div className="CompanyContainer">
            <div className="H8 CompanyLabel">
                <label>Company : {companies ? pageParam.totalCount : 0}</label>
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
                    <div className="ButtonFrame">
                        <ButtonBaseFrame
                            title="Add"
                            isOutlined={true}
                            isLoading={false}
                            onClick={handleAddCompanyOpenClick}
                            baseColor="#3E7BFA"
                            width="1rem"
                            height="30px"
                            fontSize="0.8rem"
                        />
                    </div>
                </div>
                {companies && (
                    <TableContainer>
                        <Table sx={{ minWidth: 650 }} aria-label="simple table">
                            <TableHead>
                                <TableRow>{renderTableHeader({columns: types.COLUMNS, paramSearch: searchParam})}</TableRow>
                            </TableHead>
                            <TableBody>
                                {companies.length > 0 &&
                                    companies.map(row => (
                                        <TableRow
                                            key={row.name}
                                            sx={{
                                                '&:last-child td, &:last-child th': { border: 0 },
                                            }}
                                        >
                                            <TableCell component="th" scope="row" align="left">
                                                {row.name}
                                            </TableCell>
                                            <TableCell align="left">{row.plan_name}</TableCell>
                                            <TableCell scope="row">
                                                {row.email && (
                                                    <div className="UserTitleContainer">
                                                        <UserAvatar
                                                            user={{
                                                                first_name: row.first_name,
                                                                last_name: row.last_name,
                                                                profile_url: row.profile_url,
                                                            }}
                                                        />
                                                        <div className="UserTitle">
                                                            <label className="Body14">
                                                                {row.first_name +
                                                                    ' ' +
                                                                    row.last_name}
                                                            </label>
                                                            <label className="Body12">
                                                                {row.email}
                                                            </label>
                                                        </div>
                                                        {row.manager_count - 1 > 0 && (
                                                            <Tooltip title={row.manager_count - 1}>
                                                                <Avatar
                                                                    alt={row.manager_count - 1}
                                                                    sx={{
                                                                        width: `${30}px`,
                                                                        height: `${30}px`,
                                                                    }}
                                                                >
                                                                    +{row.manager_count - 1}
                                                                </Avatar>
                                                            </Tooltip>
                                                        )}
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell align="right">{row.user_count}</TableCell>
                                            <TableCell align="left">
                                                {row.time_from && (
                                                    <>
                                                        {`${
                                                            getLocalTime(row.time_from).fullDate
                                                        } ~ ${getLocalTime(row.time_to).fullDate}`}
                                                    </>
                                                )}
                                            </TableCell>
                                            <TableCell align="left">
                                                <div className="MoreOption">
                                                    <MoreOption
                                                        onClick={() => {
                                                            setCompany(row);
                                                            handleFilterOpenClick();
                                                        }}
                                                    />
                                                    {company &&
                                                        company.id === row.id &&
                                                        isMoreOption && (
                                                            <div
                                                                className={
                                                                    isMoreOption
                                                                        ? 'OptionDropDown'
                                                                        : 'OptionDropDownNone'
                                                                }
                                                            >
                                                                <div
                                                                    className="DropBox"
                                                                    onMouseLeave={
                                                                        handleFilterOpenClick
                                                                    }
                                                                >
                                                                    {renderMoreOption(company)}
                                                                </div>
                                                            </div>
                                                        )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
                {pageParam.totalPage > 0 && (
                    <Pagination page={pageParam} onChangePage={handleChangePage} />
                )}
            </div>
        </div>
    );
};

export default CompanyList;
