import * as React from 'react';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import InfoCircleIcon from '../../Common/Icon/InfoCircle';
import { randomColor } from '../../../utils/randomValue';
import {
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Avatar,
} from '@mui/material';
import Pagination from '../../Common/ETC/Pagination';

const AccessLogModal = props => {
    const { isOpen, onClose, user } = props;
    const [searchParam, setSearchParam] = React.useState(null);
    const [pageParam, setPageParam] = React.useState({
        limit: 2,
        totalCount: 0,
        currentPage: 0,
        totalPage: 0,
    });

    const handleChangePage = value => {
        let result = {
            ...pageParam,
            currentPage: value,
        };
        setPageParam(result);
    };

    const renderAvatar = user => {
        let tempAvatar = null;
        if (user.profile_url === null) {
            tempAvatar = (
                <Avatar
                    alt={user.first_name[0] + user.last_name[0]}
                    sx={{
                        width: '50px',
                        height: '50px',
                        fontSize: '20px',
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
                        width: '50px',
                        height: '50px',
                    }}
                />
            );
        }
        return tempAvatar;
    };

    const renderAccessLog = (
        <div className="AccessLogContainer">
            <div className="Profile">
                <div>{renderAvatar(user)}</div>
                <div className="Label">
                    <label className="H8">{user.first_name + ' ' + user.last_name}</label>
                    <label className="Body16">{user.email}</label>
                </div>
            </div>
            <div className="Log">
                <TableContainer>
                    <Table sx={{ minWidth: '10.25rem' }} aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <TableCell align="left">Time</TableCell>
                                <TableCell align="left">Device</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody></TableBody>
                    </Table>
                </TableContainer>
                <Pagination page={pageParam} onChangePage={handleChangePage} />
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
                width="31.25rem"
                height="28.875rem"
            />
        </>
    );
};

export default AccessLogModal;
