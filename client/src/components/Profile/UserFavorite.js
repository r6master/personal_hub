// import * as React from 'react';
// import './Style/Profile.css';
// import { useDispatch, useSelector } from 'react-redux';
// import { setUsers, resetUsers } from '../../actions';
// import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
// import SearchBox from '../Common/ETC/SearchBox';
// import axios from 'axios';
// import { checkTokenExpire, fetchToken } from '../../utils/auth';
// import Pagination from '../Common/ETC/Pagination';
// import MoreOption from '../Common/Button/MoreOption';
// import Notification from '../Common/ETC/Notification';
// import ButtonBaseFrame from '../Common/Button/BaseFrame';
// import AddAssignUserModal from '../Common/Modal/AddAssignUserModal';
// import UserAvatar from '../Common/ETC/UserAvatar';

// const UserFavorite = () => {
//     const users = useSelector(state => state.users.users);
//     const dispatch = useDispatch();
//     const [keyword, setKeyword] = React.useState('');
//     const [isMoreOption, setIsMoreOption] = React.useState(false);
//     const [isAddAssignUser, setIsAddAssignUser] = React.useState(false);
//     const [user, setUser] = React.useState(null);
//     const [notification, setNotification] = React.useState({
//         open: false,
//         message: null,
//         type: null,
//     });
//     const [searchParam, setSearchParam] = React.useState({
//         keyword: null,
//         sort_key: 'time_created',
//         sort_order: 'DESC',
//     });
//     const [pageParam, setPageParam] = React.useState({
//         limit: 8,
//         totalCount: 0,
//         currentPage: 0,
//         totalPage: 0,
//     });

//     const [searchAssignableParam, setSearchAssignableParam] = React.useState({
//         keyword: '',
//         limit: 10,
//     });

//     React.useEffect(async () => {
//         fetchUsers(searchParam, pageParam);
//     }, []);

//     const initParam = () => {
//         let paramSearch = {
//             ...searchParam,
//             user_id: null,
//             keyword: null,
//             sort_key: 'time_created',
//             sort_order: 'DESC',
//         };
//         let paramPage = {
//             ...pageParam,
//             totalCount: 0,
//             currentPage: 0,
//             totalPage: 0,
//         };
//         setSearchParam(paramSearch);
//         setPageParam(paramPage);

//         return { paramSearch, paramPage };
//     };

//     const handleNotificationClose = () => {
//         setNotification({ ...notification, open: false });
//     };

//     const handleNotificationOpen = (message, type) => {
//         setNotification({
//             open: true,
//             message: message,
//             type: type,
//         });
//     };

//     const fetchUsers = async (paramSearch, paramPage) => {
//         const request = await axios.get(
//             `/api/favorite_users?keyword=${paramSearch.keyword}&sort_key=${paramSearch.sort_key}&sort_order=${paramSearch.sort_order}&page=${paramPage.currentPage}&limit=${paramPage.limit}`,
//             await checkTokenExpire(),
//         );
//         const { is_success, result } = request.data;
//         if (is_success) {
//             dispatch(resetUsers());
//             setPageParam({
//                 limit: result.limit,
//                 totalCount: result.total_count,
//                 totalPage: Math.ceil(result.total_count / result.limit),
//                 currentPage: parseInt(result.page),
//             });
//             dispatch(setUsers(result.users));
//         } else {
//         }
//     };

//     const fetchAssignableList = async searchParam => {
//         const request = await axios.get(
//             `/api/favorite_users_assignable?keyword=${searchParam.keyword}&limit=${searchParam.limit}`,
//             await checkTokenExpire(),
//         );
//         return request.data;
//     };

//     const handleChangeKeyword = value => {
//         setKeyword(value);
//     };

//     const handleChangePage = value => {
//         let result = {
//             ...pageParam,
//             currentPage: value,
//         };
//         fetchUsers(searchParam, result);
//         setPageParam(result);
//     };

//     const handleSearchList = async value => {
//         let searchOption = searchParam;
//         let searchPageOption = pageParam;
//         if (value === '') {
//             searchOption = initParam().paramSearch;
//             searchPageOption = initParam().paramPage;
//         }
//         setKeyword(value);
//         searchOption = {
//             ...searchOption,
//             keyword: value === '' ? null : value,
//         };
//         searchPageOption = {
//             ...searchPageOption,
//             currentPage: 0,
//         };

//         setSearchParam(searchOption);
//         setPageParam(searchPageOption);

//         await fetchUsers(searchOption, searchPageOption);
//     };

//     const renderMoreOption = user => {
//         const handleRemoveUser = async user => {
//             const request = await axios.delete('/api/favorite_user', {
//                 headers: { Authorization: `Bearer ${fetchToken()}` },
//                 data: { target_id: user.id },
//             });

//             const { is_success, message } = request.data;
//             if (is_success) {
//                 setIsMoreOption(false);
//                 await fetchUsers(searchParam, pageParam);
//                 handleNotificationOpen('User has been removed form the company', 'success');
//             } else {
//                 handleNotificationOpen(message, 'error');
//             }
//         };

//         return (
//             <>
//                 <a
//                     key="UserRemove"
//                     data-value="UserRemove"
//                     id="UserRemove"
//                     onClick={() => handleRemoveUser(user)}
//                 >
//                     Delete User
//                 </a>
//             </>
//         );
//     };

//     const handleMoreOptionOpenClick = value => {
//         setIsMoreOption(value);
//     };

//     const handleFilterOpenClick = () => {
//         let result = isMoreOption;
//         if (isMoreOption) result = false;
//         else result = true;
//         setIsMoreOption(result);

//         if (handleMoreOptionOpenClick !== undefined) handleMoreOptionOpenClick(result);
//     };

//     const handleAddAssignUserOpenClick = () => {
//         let result = isAddAssignUser;
//         if (result) {
//             result = false;
//         } else {
//             result = true;
//         }
//         setIsAddAssignUser(result);
//     };

//     const handleAddAssignUser = async user_id => {
//         if (user_id === undefined || user_id === null) {
//             handleNotificationOpen('Please enter user id.', 'error');
//         } else {
//             const request = await axios.post(
//                 '/api/favorite_user',
//                 { user_id: user_id },
//                 await checkTokenExpire(),
//             );
//             const { is_success, message } = request.data;
//             if (is_success) {
//                 await fetchUsers(searchParam, pageParam);
//                 handleNotificationOpen('Add user success', 'success');
//             } else {
//                 handleNotificationOpen(message, 'error');
//             }
//         }
//         handleAddAssignUserOpenClick();
//     };

//     return (
//         <>
//             <div className="UserFavoriteContainer">
//                 <div className="SmallTitle UserLabel">
//                     <label>User : {pageParam.totalCount}</label>
//                 </div>
//                 <div className="SearchContainer">
//                     <div className="OptionFrame">
//                         <SearchBox
//                             width="15.54rem"
//                             height="2.5rem"
//                             isDetailSearchOption={false}
//                             isDetailSearchWindow={false}
//                             searchType={'User'}
//                             onKeyPress={handleSearchList}
//                             onSearchList={null}
//                             searchList={[]}
//                             keyword={keyword}
//                             onChangeKeyword={handleChangeKeyword}
//                             detailSearchComponent={null}
//                             onDetailSearchCancel={null}
//                             onDetailSearchClick={null}
//                         />
//                     </div>
//                     <div className="ButtonFrame">
//                         <ButtonBaseFrame
//                             title="Add"
//                             isOutlined={true}
//                             isLoading={false}
//                             onClick={handleAddAssignUserOpenClick}
//                             baseColor="#3E7BFA"
//                             width="1rem"
//                             height="30px"
//                             fontSize="0.8rem"
//                         />
//                     </div>
//                 </div>

//                 <TableContainer>
//                     <Table sx={{ minWidth: 650 }} aria-label="simple table">
//                         <TableHead>
//                             <TableRow>
//                                 <TableCell>User</TableCell>
//                                 <TableCell align="left">Company</TableCell>
//                                 <TableCell align="left"></TableCell>
//                             </TableRow>
//                         </TableHead>
//                         <TableBody>
//                             {users.length > 0 &&
//                                 users.map(row => (
//                                     <TableRow
//                                         key={row.first_name}
//                                         sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
//                                     >
//                                         <TableCell component="th" scope="row">
//                                             <div className="UserTitleContainer">
//                                                 <UserAvatar user={row} />
//                                                 <div className="UserTitle">
//                                                     <label className="DropdownButtonText">
//                                                         {row.first_name + ' ' + row.last_name}
//                                                     </label>
//                                                     <label className="Body12">{row.email}</label>
//                                                 </div>
//                                             </div>
//                                         </TableCell>
//                                         <TableCell align="left">{row.company_name}</TableCell>
//                                         <TableCell align="left">
//                                             <div className="MoreOption">
//                                                 <MoreOption
//                                                     onClick={() => {
//                                                         setUser(row);
//                                                         handleFilterOpenClick();
//                                                     }}
//                                                 />
//                                                 {user && user.id === row.id && isMoreOption && (
//                                                     <div
//                                                         className={
//                                                             isMoreOption
//                                                                 ? 'OptionDropDown'
//                                                                 : 'OptionDropDownNone'
//                                                         }
//                                                     >
//                                                         <div
//                                                             className="DropBox"
//                                                             onMouseLeave={handleFilterOpenClick}
//                                                         >
//                                                             {renderMoreOption(user)}
//                                                         </div>
//                                                     </div>
//                                                 )}
//                                             </div>
//                                         </TableCell>
//                                     </TableRow>
//                                 ))}
//                         </TableBody>
//                     </Table>
//                 </TableContainer>
//                 <Pagination page={pageParam} onChangePage={handleChangePage} />
//                 <Notification
//                     visible={notification.open}
//                     type={notification.type}
//                     message={notification.message}
//                     onClose={handleNotificationClose}
//                 />
//                 <AddAssignUserModal
//                     isOpen={isAddAssignUser}
//                     onClick={handleAddAssignUser}
//                     onClose={handleAddAssignUserOpenClick}
//                     onFetchList={fetchAssignableList}
//                     searchParam={searchAssignableParam}
//                 />
//             </div>
//         </>
//     );
// };

// export default UserFavorite;
