import React, { useState, } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import { setSpaceData } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import * as types from './types';
import axios from 'axios';
import TableLayout from '../../Common/ETC/TableLayout';

function LobbyTable(props) {
    const { onRowClick, selectedRow,
        onOpenSpace, onRefresh,
        isSpaceInfo,
        pageParam, handleChangePage } = props;

    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces.spaces);
    const currentUser = useSelector(state => state.current_user);
    const columns = types.COLUMNS;

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedSpace, setSelectedSpace] = useState('');
    const ref = React.useRef(null);

    const handleClickOutside = (event) => {
        if (ref.current && !ref.current.contains(event.target)) {
            setIsDeleteModalOpen(false);
        }
    };

    React.useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
        };
    }, []);

    const handleDetailClick = (space) => {
        onOpenSpace();
        dispatch(setSpaceData(space));
    }

    const handleDeleteClick = (space) => {
        setSelectedSpace(space)
        setIsDeleteModalOpen(true);
    }

    const handleRowClick = (space) => {
        onRowClick(space);
        onOpenSpace();
        dispatch(setSpaceData(space));
    };

    const handleDeleteSpace = async space => {
        const request = await axios.put(
            `/api/space_quit?space_id=${space.id}`,
            { space_id: space.id },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            onRefresh();
        }
        setIsDeleteModalOpen(false);
    }

    const checkSpacePrivacy = level => {
        switch (level) {
            case 'PRIVATE':
                return <PrivateIcon color="#B8BEC5" />;
            case 'PUBLIC':
                return <PublicIcon color="#B8BEC5" />;
            default:
                return '';
        }
    };

    const renderSpaceTableContent = (column, space) => {
        switch (column.id) {
            case 'title':
                return (
                    <div className="Title isOverFlow">
                        <span className="TextEllipsis Body1">{space.title}</span>
                        <div className="PrivacyIcon">
                            {checkSpacePrivacy(space.privacy_level)}
                        </div>
                    </div>
                );
            case 'company_name':
                return (
                    <div className="CompanyName isOverFlow" >
                        <p className="TextEllipsis Body1">{space.company_name}</p>
                    </div>
                );
            case 'creator':
                return (
                    <div className="Creator">
                        <UserAvatar
                            user={{
                                first_name: space.creator.first_name,
                                last_name: space.creator.last_name,
                                profile_url: space.creator.profile_url,
                            }}
                            size={40}
                        />
                    </div>
                );
            case 'time_created':
                return (
                    <div className="CreatedTime isOverFlow">
                        <span className="TextEllipsis Body1">
                            {getLocalTime(space.time_created).daysAgo}
                        </span>
                    </div>
                );
            case 'users':
                return (
                    <div className="AvatarUsers">
                        <UserAvatarGroup users={space.users} size={40} maxCnt={5} />
                    </div>
                );
            case 'more_option':
                return (
                    <MoreOptionDropDown onMoreOptionClick={() => onRowClick(space)}
                        childNodes={renderMoreOption(space)}
                    />
                )
        }
    };

    const renderMoreOption = (space) => {
        let result = [];
        result.push(
            {
                title: <span className="Body1">Detail</span>,
                onClick: () => handleDetailClick(space)
            },
        );
        if (currentUser.data.is_system_admin || currentUser.data.is_company_admin ||
            space.creator_id === currentUser.data.id) {
            result.push(
                {
                    title: <span className="Body1 DeleteBtn">Delete</span>,
                    onClick: () => handleDeleteClick(space)
                },
            );
        };
        return result;
    }

    const renderMessage = (space) => (
        <div className={isDeleteModalOpen ? "ConfirmMessageBack" : ''}>
            <div className={'ConfirmMessage ' + (isDeleteModalOpen ? 'openModal' : '')} ref={ref}>
                {isDeleteModalOpen ? (
                    <>
                        <div className='MessageContent'>
                            <div className="Title ButtonText1">
                                Delete
                            </div>
                            <div className="Description Body2">
                                Would you like to delete the space?
                            </div>
                        </div>
                        <div className="MessageButton">
                            <div className='ButtonText2 CancelBtn'
                                onClick={() => setIsDeleteModalOpen(false)}>
                                Cancel
                            </div>
                            <div className='ButtonText1 ConfirmBtn'
                                onClick={() => handleDeleteSpace(space)}>
                                Delete
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    )

    return (
        <>
            <TableLayout columns={columns} selectedRow={selectedRow}
                pageParam={pageParam} handleChangePage={handleChangePage}
                dataSet={spaces} isOpenDetail={isSpaceInfo} onRowClick={handleRowClick}
                renderContent={renderSpaceTableContent}
            />
            {renderMessage(selectedSpace)}
        </>
    );
}

export default LobbyTable;
