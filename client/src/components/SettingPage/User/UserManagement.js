import * as React from 'react';
import '../Style/User.css';
import CompanyFilterDropdown from '../../Common/SelectBox/CompanyFilterDropdown';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompanyList, setUsers, resetUsers, updateUser } from '../../../actions';
import {
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Avatar,
} from '@mui/material';
import SearchBox from '../../Common/ETC/SearchBox';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import * as constants from './UserConstant';
import axios from 'axios';
import { authorizeRequest, fetchToken } from '../../../utils/token';
import Pagination from '../../Common/ETC/Pagination';
import MoreOption from '../../Common/Button/MoreOption';
import QuestionButton from '../../Common/Button/Question';
import MessageModal from '../../Common/Modal/Message';
import { randomColor } from '../../../utils/randomValue';
import Notification from '../../Common/ETC/Notification';
import AccessLogModal from './AccessLogModal';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckIcon from '@mui/icons-material/Check';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import AddAssignUserModal from '../../Common/Modal/AddAssignUserModal';
import { getLocalTime } from '../../../utils/getLocalTime';

const UserManagement = () => {
    const companies = useSelector(state => state.companies.data);
    const current_user = useSelector(state => state.current_user.data);
    const users = useSelector(state => state.users.users);
    const dispatch = useDispatch();
    const [keyword, setKeyword] = React.useState('');
    const [modalMessage, setModelMessage] = React.useState({
        isOpen: false,
        title: '',
        message: null,
        targetObject: null,
    });
    const [isMoreOption, setIsMoreOption] = React.useState(false);
    const [isAccessLogOpen, setIsAccessLogOpen] = React.useState(false);
    const [isAddAssignUser, setIsAddAssignUser] = React.useState(false);
    const [user, setUser] = React.useState(null);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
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

    const [searchAssignableParam, setSearchAssignableParam] = React.useState({
        company_id: null,
        keyword: '',
        limit: 10,
    });

    React.useEffect(async () => {
        if (current_user.is_system_admin) {
            await dispatch(fetchCompanyList());
        }
        
    }, []);

    React.useEffect(async () => {
        let company_id = null;
        if (companies.length === 0){
            company_id = current_user.company_id;
        }
        else{
            company_id = companies[0].id;
        }
        
        let searchOption = { ...searchParam, company_id: company_id };
        fetchUsers(searchOption, pageParam);
        setSearchParam(searchOption);
        setSearchAssignableParam({ ...searchAssignableParam, company_id: company_id });
    }, [companies]);

    const initParam = () => {
        let paramSearch = {
            ...searchParam,
            user_id: null,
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

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleNotificationOpen = (message, type) => {
        setNotification({
            open: true,
            message: message,
            type: type,
        });
    };

    const handleCompanySelect = element => {
        dispatch(resetUsers());
        let searchOption = { ...initParam().paramSearch, company_id: element.id };
        fetchUsers(searchOption, pageParam);
        setSearchParam(searchOption);
        setKeyword('');
    };

    const handleSelectStatus = (prop, element) => {
        let searchOption = { ...searchParam, status: { type: element } };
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
            dispatch(resetUsers());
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

    const fetchAssignableList = async searchParam => {
        const request = await axios.get(
            `/api/company_assignable_users?company_id=${searchParam.company_id}&keyword=${searchParam.keyword}&limit=${searchParam.limit}`,
            authorizeRequest(),
        );
        return request.data;
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        fetchUsers(searchParam, result);
        setPageParam(result);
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

    const renderMoreOption = user => {
        const handleRemoveUserModal = () => {
            setModelMessage({
                isOpen: true,
                title: 'Remove User',
                message: (
                    <>
                        <WarningAmberIcon fontSize="small" color="warning" />
                        <label>Do you really want to remove?</label>
                    </>
                ),
                onClick: () => handleRemoveUser(user),
                targetObject: `User: ${user.email}`,
                okButtonColor: '#FF3B3B',
                okButtonName: 'Delete',
                okIcon: <DeleteIcon />,
            });
        };

        const handleSuspendedUserModal = () => {
            if (user.is_banned) {
                setModelMessage({
                    isOpen: true,
                    title: 'Unsuspend User',
                    onClick: () => handleBanUserOptionChange(user),
                    message: (
                        <>
                            <label>Are you sure you want to unsuspend this user?</label>
                        </>
                    ),
                    targetObject: `User: ${user.email}`,
                    okButtonColor: null,
                    okButtonName: 'Yes',
                    okIcon: <CheckIcon />,
                });
            } else {
                setModelMessage({
                    isOpen: true,
                    title: 'Suspend User',
                    onClick: () => handleBanUserOptionChange(user),
                    message: (
                        <>
                            <label>Are you sure you want to suspend this user?</label>
                        </>
                    ),
                    targetObject: `User: ${user.email}`,
                    okButtonColor: '#FF3B3B',
                    okButtonName: 'Yes',
                    okIcon: <CheckIcon />,
                });
            }
        };

        return (
            <>
                <a key="IsBan" data-value="IsBan" id="IsBan" onClick={handleSuspendedUserModal}>
                    {user.is_banned ? 'Un-suspend User' : 'Suspend User'}
                </a>
                <a
                    key="UserRemove"
                    data-value="UserRemove"
                    id="UserRemove"
                    onClick={handleRemoveUserModal}
                >
                    Delete User
                </a>
            </>
        );
    };

    const handleRemoveUser = async user => {
        const request = await axios.delete('/api/company_user', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { company_id: searchParam.company_id, user_id: user.id },
        });

        const { is_success, message } = request.data;
        if (is_success) {
            handleCloseMessageModal();
            setIsMoreOption(false);
            await fetchUsers(searchParam, pageParam);
            handleNotificationOpen('User has been removed form the company', 'success');
        } else {
            handleNotificationOpen(message, 'error');
        }
    };

    const handleBanUserOptionChange = async user => {
        const request = await axios.put(
            user.is_banned ? '/api/unsuspend_user' : '/api/suspend_user',
            { id: user.id },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            handleCloseMessageModal();
            await fetchUsers(searchParam, pageParam);
            dispatch(
                updateUser({
                    ...user,
                    status: user.is_banned
                        ? constants.userStatus[1].name
                        : constants.userStatus[2].name,
                    is_banned: !user.is_banned,
                }),
            );
            handleNotificationOpen(message, 'success');
        } else {
            handleNotificationOpen(message, 'error');
        }
    };

    const handleCloseMessageModal = async () => {
        setModelMessage({ ...MessageModal, isOpen: false });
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

    const handleAddAssignUserOpenClick = () => {
        let result = isAddAssignUser;
        if (result) {
            result = false;
        } else {
            result = true;
        }
        setIsAddAssignUser(result);
    };

    const handleAddAssignUser = async (user_id) => {
        if (user_id === undefined || user_id === null) {
            handleNotificationOpen('Please enter user id.', 'error');
        } else {
            const request = await axios.put(
                '/api/company_user',
                { company_id: searchParam.company_id, user_id: user_id },
                authorizeRequest(),
            );
            const { is_success, message } = request.data;
            if (is_success) {
                handleCloseMessageModal();
                await fetchUsers(searchParam, pageParam);
                handleNotificationOpen('Add user success', 'success');
            } else {
                handleNotificationOpen(message, 'error');
            }
        }
        handleAddAssignUserOpenClick();
    };

    const renderAvatar = user => {
        let tempAvatar = null;
        if (user.profile_url === null) {
            tempAvatar = (
                <Avatar
                    alt={user.first_name[0] + user.last_name[0]}
                    sx={{
                        width: '32px',
                        height: '32px',
                        fontSize: '12px',
                        bgcolor: randomColor(user.first_name + user.last_name),
                    }}
                >
                    {user.first_name[0].toUpperCase()}
                    {user.last_name[0].toUpperCase()}
                </Avatar>
            );
        } else {
            tempAvatar = (
                <Avatar
                    alt={user.first_name[0] + user.last_name[0]}
                    src={user.profile_url}
                    sx={{
                        width: '32px',
                        height: '32px',
                    }}
                />
            );
        }
        return tempAvatar;
    };

    const handleAccessLogOpen = () => {
        let result = isAccessLogOpen;
        if (isAccessLogOpen) {
            result = false;
        } else {
            result = true;
        }
        setIsAccessLogOpen(result);
    };

    return (
        <>
            <div className="UserContainer">
                {current_user.is_system_admin && companies.length > 0 && (
                    <CompanyFilterDropdown data={companies} onChange={handleCompanySelect} />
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
                    <div className="ButtonFrame">
                        <ButtonBaseFrame
                            title="Add"
                            isOutlined={true}
                            isLoading={false}
                            onClick={handleAddAssignUserOpenClick}
                            baseColor="#3E7BFA"
                            width="1rem"
                            height="30px"
                            fontSize="0.8rem"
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
                                            <div className="UserTitleContainer">
                                                {renderAvatar(row)}
                                                {row.first_name + row.last_name}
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
                                ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Pagination page={pageParam} onChangePage={handleChangePage} />
                {user && (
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
                <Notification
                    visible={notification.open}
                    type={notification.type}
                    message={notification.message}
                    onClose={handleNotificationClose}
                />
                {user && (
                    <AccessLogModal
                        isOpen={isAccessLogOpen}
                        user={user}
                        onClose={handleAccessLogOpen}
                    />
                )}
                <AddAssignUserModal
                    isOpen={isAddAssignUser}
                    onClick={handleAddAssignUser}
                    onClose={handleAddAssignUserOpenClick}
                    onFetchList={fetchAssignableList}
                    searchParam={searchAssignableParam}
                />
            </div>
        </>
    );
};

export default UserManagement;
