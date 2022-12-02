/* eslint-disable */
/* eslint-disable */
import * as React from 'react';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import InfoCircleIcon from '../../Common/Icon/InfoCircle';
import {
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody
} from '@mui/material';
import Pagination from '../../Common/ETC/Pagination';
import UserAvatar from '../../Common/ETC/UserAvatar';
import { getLocalTime } from '../../../utils/getLocalTime';

const AccessLogModal = props => {
    const { isOpen, onClose, user } = props;
    const [accessLog, setAccessLog] = React.useState([]);
    const [searchParam, setSearchParam] = React.useState({
        user_id: null,
        sort_key: 'time_access',
        sort_order: 'DESC',
    });
    const [pageParam, setPageParam] = React.useState({
        limit: 5,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });

    React.useEffect(()=>{
        let searchOption = { ...searchParam, user_id: user.id };
        fetchLogs(searchOption, pageParam);
        setSearchParam(searchOption);
    },[user])

    const fetchLogs = async (paramSearch, paramPage) => {
        const request = await axios.get(
            `/api/personal_access_log?user_id=${paramSearch.user_id}&sort_key=${paramSearch.sort_key}&sort_order=${paramSearch.sort_order}&page=${paramPage.currentPage}&limit=${paramPage.limit}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setPageParam({
                limit: result.limit,
                totalCount: result.total_count,
                totalPage: Math.ceil(result.total_count / parseInt(result.limit)),
                currentPage: parseInt(result.page),
            });
            setAccessLog(result.logs)
        }
    };

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        fetchLogs(searchParam, result);
        setPageParam(result);
    };

    const renderAccessLog = (
        <div className="AccessLogContainer">
            <div className="Profile">
                <div>
                    <UserAvatar user={user} />
                </div>
                <div className="Label">
                    <label className="SmallTitle">{user.first_name + ' ' + user.last_name}</label>
                    <label className="DropdownButtonText">{user.email}</label>
                </div>
            </div>
            <div className="Log">
                <TableContainer>
                    <Table sx={{ minWidth: '10.25rem' }} aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <TableCell align="left">Time</TableCell>
                                <TableCell align="left">IP</TableCell>
                                <TableCell align="left">Device</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                        {accessLog.length > 0 &&
                                accessLog.map(row => (
                                    <TableRow
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                        <TableCell align="left">
                                            {row.time_access && (
                                                <>
                                                    {getLocalTime(row.time_access).fullDate}
                                                </>
                                            )}
                                        </TableCell>
                                        <TableCell align="left">{row.ip_address}</TableCell>
                                        <TableCell align="left">{row.module_name}</TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                {pageParam.totalPage > 0 && <Pagination page={pageParam} onChangePage={handleChangePage} />}
            </div>
            <div className="Footer">
                <ButtonBaseFrame
                    title="OK"
                    isOutlined={true}
                    isLoading={false}
                    onClick={onClose}
                    baseColor={'#8F90A6'}
                    width="2rem"
                    height="1.875rem"
                    fontSize="0.7rem"
                />
            </div>
        </div>
    );

    return (
        <>
            <BaseFrameModal
                icon={<InfoCircleIcon color={ColorTypes.MAINBLUE} size={34} />}
                title="User Access Log"
                contents={renderAccessLog}
                isOpen={isOpen}
                width="36.25rem"
                height="36.875rem"
            />
        </>
    );
};

export default AccessLogModal;
