import * as React from 'react';
import '../Style/Company.css';
import { useDispatch } from 'react-redux';
import SearchBox from '../../Common/ETC/SearchBox';
import UserAvatar from '../../Common/Info/UserAvatar';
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
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import { setCompanies, resetCompanies, deleteCompany } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import Pagination from '../../Common/ETC/Pagination';
import MoreOption from '../../Common/Button/MoreOption';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import AddCompanyModal from './AddCompanyModal';
import CloseIcon from '@mui/icons-material/Close';
import MessageModal from '../../Common/Modal/Message';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import * as types from './types';
import OptionDropDown from '../../Common/ETC/OptionDropDown';

const CompanyList = props => {
    const dispatch = useDispatch();
    const { companies, onNotificationOpen, onOpenInformation } = props;
    const [isMoreOption, setIsMoreOption] = React.useState(false);
    const [keyword, setKeyword] = React.useState('');
    const [isAddCompany, setIsAddCompany] = React.useState(false);
    const [company, setCompany] = React.useState(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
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
    const [modalMessage, setModelMessage] = React.useState({
        isOpen: false,
        title: '',
        message: null,
        targetObject: null,
    });

    React.useEffect(() => {
        fetchCompanies(searchParam, pageParam);
        return () => {
            dispatch(resetCompanies());
        };
    }, []);

    const fetchCompanies = async (paramSearch, paramPage) => {
        const request = await axios.get(
            `/api/companies?keyword=${paramSearch.keyword}&sort_key=${paramSearch.sort_key}&sort_order=${paramSearch.sort_order}&page=${paramPage.currentPage}&limit=${paramPage.limit}`,
            await checkTokenExpire(),
        );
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

    const handleCloseMessageModal = async () => {
        setModelMessage({ ...MessageModal, isOpen: false });
    };

    const onChangeSort = (event, property) => {
        let paramSearch = {
            ...searchParam,
            sort_key: property,
            sort_order: searchParam.sort_order === types.ASC ? types.DESC : types.ASC,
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

    const renderMoreOption = company => {
        const handleRemoveCompanyModal = () => {
            setModelMessage({
                isOpen: true,
                title: 'Delete Company',
                message: (
                    <>
                        <WarningAmberIcon fontSize="small" color="warning" />
                        <label>Do you really want to delete?</label>
                    </>
                ),
                onClick: () => handleRemoveCompany(company),
                targetObject: `Company: ${company.name}`,
                okButtonColor: '#FF3B3B',
                okButtonName: 'Delete',
                okIcon: <DeleteIcon />,
            });
        };

        return (
            <OptionDropDown
                isMoreOptions={isMoreOption}
                closeMoreOptions={handleFilterOpenClick}
                anchorEl={anchorEl}
                childNodes={renderOption(company, onOpenInformation, handleRemoveCompanyModal)}
                width="139px"
                margin="8px 0px 0px 0px"
                horizontalBoxPosition="left"
            />
        );
    };

    const renderOption = (company, onOpenInformation, handleRemoveCompanyModal) => {
        let result = [];
        result.push({
            title: (
                <div
                    key="CompanyInformation"
                    data-value="CompanyInformation"
                    id="CompanyInformation"
                >
                    Information
                </div>
            ),
            onClick: () => onOpenInformation(company.id),
        });
        result.push({
            title: (
                <div key="DeleteCompany" data-value="DeleteCompany" id="DeleteCompany">
                    Delete
                </div>
            ),
            onClick: () => handleRemoveCompanyModal(company),
        });
        return result;
    };

    const handleAddCompany = async values => {
        if (!values.name || values.name === '') {
            onNotificationOpen({
                open: true,
                message: 'A name is required.',
                type: 'error',
            });
            return;
        }

        if (!values.time_from || values.time_from === '') {
            onNotificationOpen({
                open: true,
                message: 'Period is required.',
                type: 'error',
            });
            return;
        }

        if (!values.time_to || values.time_to === '') {
            onNotificationOpen({
                open: true,
                message: 'Period is required.',
                type: 'error',
            });
            return;
        }

        if (values.time_from > values.time_to) {
            onNotificationOpen({
                open: true,
                message: 'The start time cannot be greater than the end time.',
                type: 'error',
            });
            return;
        }

        const request = await axios.post('/api/company', values, await checkTokenExpire());
        const { is_success, result, message } = request.data;
        if (is_success) {
            handleAddCompanyOpenClick();
            onNotificationOpen({
                open: true,
                message: 'Company has been added',
                type: 'success',
            });
            onOpenInformation(result.id);
        } else {
            handleAddCompanyOpenClick();
            onNotificationOpen({
                open: true,
                message: message,
                type: 'error',
            });
        }
    };

    const handleRemoveCompany = async company => {
        const request = await axios.delete('/api/company', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: company.id },
        });
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(deleteCompany(result));
            onNotificationOpen({
                open: true,
                message: 'Company has been deleted successfully',
                type: 'success',
            });
        } else {
            onNotificationOpen({
                open: true,
                message: 'Company could not be deleted',
                type: 'error',
            });
        }
        handleCloseMessageModal();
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
                        key={column.name}
                        align={column.align}
                        style={{
                            minWidth: column.minWidth,
                            maxWidth: column.maxWidth,
                            width: column.width,
                        }}
                        sortDirection={
                            paramSearch.sort_key === column.name ? paramSearch.sort_order : false
                        }
                    >
                        <TableSortLabel
                            active={paramSearch.sort_key === column.name}
                            direction={
                                paramSearch.sort_key === column.name
                                    ? paramSearch.sort_order
                                    : types.ASC
                            }
                            onClick={createSortHandler(column.name)}
                        >
                            {column.label}
                            {paramSearch.sort_key === column.name ? (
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
        <div className="CompanyListContainer">
            <div className="SmallTitle CompanyLabel">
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
                                <TableRow>
                                    {renderTableHeader({
                                        columns: types.COLUMNS,
                                        paramSearch: searchParam,
                                    })}
                                </TableRow>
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
                                                            <label className="DropdownButtonText">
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
                                                        onClick={(e) => {
                                                            setCompany(row);
                                                            handleFilterOpenClick();
                                                            setAnchorEl(e.currentTarget);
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
            {company && (
                <MessageModal
                    title={modalMessage.title}
                    message={modalMessage.message}
                    targetObject={modalMessage.targetObject}
                    visible={modalMessage.isOpen}
                    width="25rem"
                    onClick={modalMessage.onClick}
                    onClose={handleCloseMessageModal}
                    cancelIcon={<CloseIcon />}
                    okIcon={modalMessage.okIcon}
                    okButtonName={modalMessage.okButtonName}
                    okButtonColor={modalMessage.okButtonColor}
                />
            )}
            <AddCompanyModal
                isOpen={isAddCompany}
                onClose={handleAddCompanyOpenClick}
                onNotificationOpen={onNotificationOpen}
                onAddCompany={handleAddCompany}
            />
        </div>
    );
};

export default CompanyList;
