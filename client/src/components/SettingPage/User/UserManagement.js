import * as React from 'react';
import '../Style/User.css';
import CompanyFilterDropdown from '../../Common/SelectBox/CompanyFilterDropdown';
import { useDispatch, useSelector } from 'react-redux';
import { setUsers, resetUsers, updateUser, setCompanies, resetCompanies, fetchGroupData } from '../../../actions';
import {
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TableSortLabel,
    Box,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import SearchBox from '../../Common/ETC/SearchBox';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import * as types from './types';
import axios from 'axios';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import Pagination from '../../Common/ETC/Pagination';
import MoreOption from '../../Common/Button/MoreOption';
import QuestionButton from '../../Common/Button/Question';
import MessageModal from '../../Common/Modal/Message';
import UserRoleModal from './UserRoleModal';
import Notification from '../../Common/ETC/Notification';
import AccessLogModal from './AccessLogModal';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckIcon from '@mui/icons-material/Check';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import AddAssignUserModal from '../../Common/Modal/AddAssignUserModal';
import UserAvatar from '../../Common/Info/UserAvatar';
import { getLocalTime } from '../../../utils/getLocalTime';
import InviteUserModal from './InviteUserModal';
import InfoNotification from '../../Common/ETC/InfoNotification';
import OptionDropDown from '../../Common/ETC/OptionDropDown';
import UserGroupAssignModal from './UserGroupAssignModal';

const UserManagement = () => {
    const companies = useSelector(state => state.companies.companies);
    const currentUser = useSelector(state => state.current_user.data);
    const users = useSelector(state => state.users.users);
    const dispatch = useDispatch();
    const [keyword, setKeyword] = React.useState('');
    const [company, setCompany] = React.useState(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [modalMessage, setModelMessage] = React.useState({
        isOpen: false,
        title: '',
        message: null,
        targetObject: null,
    });
    const [isMoreOption, setIsMoreOption] = React.useState(false);
    const [isRoleModalOpen, setIsRoleModalOpen] = React.useState(false);
    const [isGroupAssignModalOpen, setIsGroupAssignModalOpen] = React.useState(false);
    const [isInvitationModalOpen, setIsInvitationModalOpen] = React.useState(false);
    const [isAccessLogOpen, setIsAccessLogOpen] = React.useState(false);
    const [isAddAssignUser, setIsAddAssignUser] = React.useState(false);
    const [user, setUser] = React.useState(null);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [searchParam, setSearchParam] = React.useState({
        company_id: null,
        status: types.userStatus[0],
        keyword: null,
        sort_key: 'first_name',
        sort_order: types.ASC,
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
        fetchCompanies();
        let searchLimit = 9;
        if (document.body.clientHeight <= 820) {
            searchLimit = 7;
        }
        const pageOption = {...pageParam, limit: searchLimit};
        if (currentUser.is_system_admin) {
            fetchUsers(searchParam, pageOption);
            setSearchAssignableParam({ ...searchAssignableParam, company_id: null });
        } else {
            const searchOption = { ...searchParam, company_id: currentUser.company_id };
            fetchUsers(searchOption, pageOption);
            setSearchParam(searchOption);
            setSearchAssignableParam({
                ...searchAssignableParam,
                company_id: currentUser.company_id,
            });
        }

        setPageParam(pageOption);

        return(()=>{
            dispatch(resetCompanies());
        })
    }, []);

    React.useEffect(async () => {
        if (companies.length === 0) return;
        const company = companies.find(element => element.id === currentUser.company_id);
        setCompany(company);
        dispatch(fetchGroupData(company));
        const searchOption = { ...searchParam, company_id: currentUser.company_id };
        fetchUsers(searchOption, pageParam);
        setSearchParam(searchOption);
        setSearchAssignableParam({ ...searchAssignableParam, company_id: null });
    }, [companies]);

    const fetchCompanies = async () => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setCompanies([{ id: null, name: 'All' }, ...result.companies]));
        }
    };

    const initParam = () => {
        const searchOption = {
            ...searchParam,
            user_id: null,
            keyword: null,
            sort_key: 'first_name',
            sort_order: 'DESC',
        };
        const pageOption = {
            ...pageParam,
            totalCount: 0,
            currentPage: 0,
            totalPage: 0,
        };
        setSearchParam(searchOption);
        setPageParam(pageOption);

        return { searchOption, pageOption };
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
        let searchOption = { ...initParam().searchOption, company_id: element.id };
        setCompany(element);
        dispatch(fetchGroupData(element.id));
        fetchUsers(searchOption, { ...pageParam, currentPage: 0 });
        setSearchParam(searchOption);
        setKeyword('');
    };

    const handleNotificationStatusClose = () => {
        setNotificationStatus({
            open: false,
            success: undefined,
            successText: '',
            failText: '',
            text: '',
            progress: 0,
        });
    };

    const handleSelectStatus = (prop, element) => {
        let searchOption =
            prop === 'status'
                ? { ...searchParam, status: { type: element } }
                : { ...searchParam, [prop]: element };
        fetchUsers(searchOption, { ...pageParam, currentPage: 0 });
        setSearchParam(searchOption);
    };

    const fetchUsers = async (searchOption, pageOption) => {
        const request = await axios.get(
            `/api/company_user?company_id=${searchOption.company_id}&status=${searchOption.status.type}&keyword=${searchOption.keyword}&sort_key=${searchOption.sort_key}&sort_order=${searchOption.sort_order}&page=${pageOption.currentPage}&limit=${pageOption.limit}`,
            await checkTokenExpire(),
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

    const fetchAssignableList = async searchParam => {
        const request = await axios.get(
            `/api/company_assignable_users?company_id=${searchParam.company_id}&keyword=${searchParam.keyword}&limit=${searchParam.limit}`,
            await checkTokenExpire(),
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
            searchOption = initParam().searchOption;
            searchPageOption = initParam().pageOption;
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

    const onChangeSort = (event, property) => {
        let searchOption = {
            ...searchParam,
            sort_key: property,
            sort_order: searchParam.sort_order === types.ASC ? types.DESC : types.ASC,
        };
        fetchUsers(searchOption, pageParam);
        setSearchParam(searchOption);
    };

    const handleGroupAssignModalOpen = () => {
        setIsGroupAssignModalOpen(true);
    };
    const handleGroupAssignModalClose = () => {
        setIsGroupAssignModalOpen(false);
    };


    const renderMoreOption = user => {
        const handleRemoveCompanyModal = () => {
            setModelMessage({
                isOpen: true,
                title: 'Remove from company',
                message: (
                    <>
                        <WarningAmberIcon fontSize="small" color="warning" />
                        <label>Do you really want to remove from company?</label>
                    </>
                ),
                onClick: () => handleRemoveUserCompany(user),
                targetObject: `User: ${user.email}`,
                okButtonColor: '#FF3B3B',
                okButtonName: 'Remove',
                okIcon: <DeleteIcon />,
            });
        };

        const handleDeleteUserModal = () => {
            setModelMessage({
                isOpen: true,
                title: 'Delete Account',
                message: (
                    <>
                        <WarningAmberIcon fontSize="small" color="warning" />
                        <label>Do you really want to delete account?</label>
                    </>
                ),
                onClick: () => handleDeleteUser(user),
                targetObject: `User: ${user.email}`,
                okButtonColor: '#FF3B3B',
                okButtonName: 'Remove',
                okIcon: <DeleteIcon />,
            });
        };

        const handleUserRoleModal = () => {
            setIsRoleModalOpen(true);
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
            <OptionDropDown
                isMoreOptions={isMoreOption}
                closeMoreOptions={handleFilterOpenClick}
                anchorEl={anchorEl}
                childNodes={renderOption(
                    user,
                    handleUserRoleModal,
                    handleSuspendedUserModal,
                    handleRemoveCompanyModal,
                    handleDeleteUserModal,
                )}
                width="139px"
                margin="8px 0px 0px 0px"
                horizontalBoxPosition="left"
            />
        );
    };

    const renderOption = (
        user,
        handleUserRoleModal,
        handleSuspendedUserModal,
        handleRemoveCompanyModal,
        handleDeleteUserModal
    ) => {
        let result = [];
        result.push({
            title: (
                <div key="UserRole" id="UserRole">
                    User Role
                </div>
            ),
            onClick: () => handleUserRoleModal(),
        });
        result.push({
            title: (
                <div key="UserGroup" id="UserGroup">
                     Assign Group
                </div>
            ),
            onClick: () => handleGroupAssignModalOpen(),
        });
        result.push({
            title: (
                <div key="IsBan" data-value="IsBan" id="IsBan">
                    {user.is_banned ? 'Un-suspend User' : 'Suspend User'}
                </div>
            ),
            onClick: () => handleSuspendedUserModal(),
        });
        result.push({
            title: (
                <div key="UserRemoveCompany" data-value="UserRemoveCompany" id="UserRemoveCompany">
                    Unassign Company
                </div>
            ),
            onClick: () => handleRemoveCompanyModal(),
        });
        //현재 사용자가 관리자이고 대상 유저의 회사가 on_prem function을 혀용한 경우 삭제 가능
        if(currentUser.is_company_admin && user.is_onprem) {
            result.push({
                title: (
                    <div className="DeleteBtn" key="UserDelete" data-value="UserDelete" id="UserDelete">
                        Delete User
                    </div>
                ),
                onClick: () => handleDeleteUserModal(),
            });
        }
      
        return result;
    };

    const handleRemoveUserCompany = async user => {
        const request = await axios.delete('/api/company_user', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { company_id: user.company_id, user_id: user.id },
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

    const handleDeleteUser = async user => {
        const request = await axios.delete('/api/user', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { user_id: user.id },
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
            await checkTokenExpire(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            handleCloseMessageModal();
            await fetchUsers(searchParam, pageParam);
            dispatch(
                updateUser({
                    ...user,
                    status: user.is_banned ? types.userStatus[1].name : types.userStatus[2].name,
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

    const handleCloseRoleModal = () => {
        setIsRoleModalOpen(false);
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

    const handleAddAssignUser = async user_id => {
        if (user_id === undefined || user_id === null) {
            handleNotificationOpen('Please enter valid user id.', 'error');
        } else {
            const request = await axios.put(
                '/api/company_user',
                { company_id: searchParam.company_id, user_id: user_id },
                await checkTokenExpire(),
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

    const handleAccessLogOpen = () => {
        let result = isAccessLogOpen;
        if (isAccessLogOpen) {
            result = false;
        } else {
            result = true;
        }
        setIsAccessLogOpen(result);
    };

    const renderTableHeader = props => {
        const { columns, searchOption } = props;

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
                            searchOption.sort_key === column.name ? searchOption.sort_order : false
                        }
                    >
                        <TableSortLabel
                            active={searchOption.sort_key === column.name}
                            direction={
                                searchOption.sort_key === column.name
                                    ? searchOption.sort_order
                                    : types.ASC
                            }
                            onClick={createSortHandler(column.name)}
                        >
                            {column.label}
                            {searchOption.sort_key === column.name ? (
                                <Box component="span" sx={visuallyHidden}>
                                    {searchOption.sort_order === types.DESC
                                        ? types.DESC
                                        : types.ASC}
                                </Box>
                            ) : null}
                        </TableSortLabel>
                    </TableCell>
                ))}
            </>
        );
    };

    return (
        <>
            <div className="UserContainer">
                <div className={currentUser.is_system_admin ? '' : 'DisplayNone'}>
                    <CompanyFilterDropdown
                        onChange={handleCompanySelect}
                        defaultValue={searchParam.company_id}
                    />
                </div>
                <div className="SmallTitle UserLabel">
                    <label>
                        User : {pageParam.totalCount}{' '}
                        {company?.id ? `(limit :  ${company.max_user})` : ''}
                    </label>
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
                        {currentUser.id && (
                            <SelectBaseFrame
                                title="Content Type"
                                width="160px"
                                height="2.25rem"
                                item={types.userStatus}
                                icon={null}
                                onClick={handleSelectStatus}
                                optionType="status"
                                activateOption={searchParam.status.type}
                            />
                        )}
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
                        <ButtonBaseFrame
                            title="Invite"
                            isOutlined={true}
                            isLoading={false}
                            onClick={() => {
                                setIsInvitationModalOpen(true);
                            }}
                            baseColor="#3E7BFA"
                            width="1rem"
                            height="30px"
                            fontSize="0.8rem"
                        />
                    </div>
                </div>

                <TableContainer>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead>
                            <TableRow>
                                {renderTableHeader({
                                    columns: types.COLUMNS,
                                    searchOption: searchParam,
                                })}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.length > 0 &&
                                users.map(row => (
                                    <TableRow
                                        key={row.id}
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                        <TableCell component="th" scope="row">
                                            <div className="UserTitleContainer">
                                                <UserAvatar user={row} />
                                                <div className="UserTitle">
                                                    <label className="DropdownButtonText">
                                                        {row.first_name + ' ' + row.last_name}
                                                    </label>
                                                    <label className="Body12">{row.email}</label>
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
                                        <TableCell align="left">{row.company_name}</TableCell>
                                        <TableCell align="left">{row.status}</TableCell>
                                        <TableCell align="left">{row.role_name}</TableCell>
                                        <TableCell align="left">
                                            <div className="MoreOption">
                                                <MoreOption
                                                    onClick={e => {
                                                        setUser(row);
                                                        handleFilterOpenClick();
                                                        setAnchorEl(e.currentTarget);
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
                {pageParam.totalPage > 0 && (
                    <Pagination page={pageParam} onChangePage={handleChangePage} />
                )}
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
                {user && (
                    <UserRoleModal
                        isOpen={isRoleModalOpen}
                        onClose={handleCloseRoleModal}
                        onConfirm={handleNotificationOpen}
                        user={user}
                        companyId={user.company_id}
                    />
                )}
                {user && isGroupAssignModalOpen &&(
                    <UserGroupAssignModal
                        isOpen={isGroupAssignModalOpen}
                        onClose={handleGroupAssignModalClose}
                        // onConfirm={handleNotificationOpen}
                        user={user}
                        companyId={user.company_id}
                        setNotificationStatus={setNotificationStatus}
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
                {company && (
                    <InviteUserModal
                        isOpen={isInvitationModalOpen}
                        onClose={() => setIsInvitationModalOpen(false)}
                        companyId={company.id}
                        companyName={company.name}
                        setNotificationStatus={setNotificationStatus}
                    />
                )}
                <InfoNotification
                    isOpen={notificationStatus.open}
                    progressValue={notificationStatus.progress}
                    text={notificationStatus.text}
                    onOpen={handleNotificationStatusClose}
                    buttonText={'Cancel'}
                    isSuccess={notificationStatus.success}
                    successText={notificationStatus.successText}
                    failText={notificationStatus.failText}
                />
            </div>
        </>
    );
};

export default UserManagement;
