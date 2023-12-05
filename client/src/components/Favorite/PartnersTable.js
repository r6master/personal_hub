import React from 'react';
import TableLayout from '../Common/ETC/TableLayout';
import { TABLE_COLUMNS } from './constants';
import axios from 'axios';
import { checkTokenExpire } from '../../utils/auth';
import MoreOptionDropDown from '../Common/ETC/MoreOptionDropDown';
import UserInfoBox from '../Common/ETC/UserInfoBox';
import styles from './Favorite.module.css'
import VideoCall from '../Common/Icon/VideoCall';

function PartnersTable({searchParam,pageParam, isRefreshList, onRefresh}) {
    const [userList, setUserList] = React.useState(null)


    React.useEffect(()=> {
        fetchFavoriteUsers()
    },[])

    React.useEffect(()=>{
        if(isRefreshList){
            fetchFavoriteUsers()
            onRefresh(false)
        }
    },[isRefreshList])

    const fetchFavoriteUsers = async() => {
            const request = await axios.get(
                `/api/favorite_users?keyword=${searchParam.keyword}&sort_key=${searchParam.sort_key}&sort_order=${searchParam.sort_order}&page=${pageParam.currentPage}&limit=${pageParam.limit}`,
                await checkTokenExpire(),
            );
            const {is_success, result} = request.data

            if(is_success){
                setUserList(result.users)
                console.log(result.users)
            }


    }

    const renderMoreOption = user => {
        let result = [];
        result.push({
            title: <span className="Body1">Remove</span>,
            // onClick: () => handleDetailClick(space),
        });

        return result;
    };

    const renderFavoriteTableContent = (column, user) => {
        switch (column.id) {
            case 'info':
                return (
                    <UserInfoBox user={user}/>
                );
            case 'department':
                return (
                    <div >
                        <p className=" Body_16pt">{user.department}</p>
                    </div>
                );
            case 'status':
                return (
                    <div >
                        <p className="Body_16pt">{user.availability_desc}</p>
                    </div>
                );
            case 'call_button':
                return (
                    <div className={styles.InviteCallButton}>
                        {/* <Cam size={50} color={'#000'} /> */}
                        {/* <VideoCallOutlinedIcon sx={{ fontSize: 50 }}/> */}
                        <VideoCall />
                    </div>
                );
            case 'more_option':
                return (
                    <MoreOptionDropDown
                        // onMoreOptionClick={() => onRowClick(space)}
                        childNodes={renderMoreOption(user)}
                    />
                );

                default: 
                console.log('')
        }
    };



    return (
        <>
        <TableLayout
                columns={TABLE_COLUMNS}
                // selectedRow={selectedRow}
                pageParam={pageParam}
                // handleChangePage={handleChangePage}
                dataSet={userList}
                // onRowClick={handleRowClick}
                renderContent={renderFavoriteTableContent}
            />


            </>
    );
}

export default PartnersTable;