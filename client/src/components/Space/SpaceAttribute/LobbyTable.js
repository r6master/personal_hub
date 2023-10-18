import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import * as types from '../type';
import axios from 'axios';
import TableLayout from '../../Common/ETC/TableLayout';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import { subscribeHubSocket, unsubscribeHubSocket } from '../socket';

function LobbyTable(props) {
    const { spaces, onRowClick, selectedRow, onOpenSpace, onRefresh, pageParam, handleChangePage } =
        props;

    const dispatch = useDispatch();
    const currentUser = useSelector(state => state.current_user);
    const columns = types.CUSTOM_COLUMNS;
    const spaceList = spaces;

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedSpace, setSelectedSpace] = useState('');

    const handleDetailClick = space => {
        onOpenSpace(space);
    };

    const handleDeleteClick = space => {
        setSelectedSpace(space);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    };

    const handleRowClick = space => {
        onRowClick(space);
        onOpenSpace(space);
    };

    const handleDeleteSpace = async space => {
        const request = await axios.put(
            `/api/space_quit?space_id=${space.id}`,
            { space_id: space.id },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            subscribeHubSocket(dispatch, null, false);
            onRefresh();
        }
        setIsDeleteModalOpen(false);
    };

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
                        <span className="TextEllipsis Body_16pt">{space.title}</span>
                        <div className="PrivacyIcon">{checkSpacePrivacy(space.privacy_level)}</div>
                    </div>
                );
            case 'company_name':
                return (
                    <div className="CompanyName isOverFlow">
                        <p className="TextEllipsis Body_16pt">{space.company_name}</p>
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
                        <span className="TextEllipsis Body_16pt">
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
                    <MoreOptionDropDown
                        onMoreOptionClick={() => onRowClick(space)}
                        childNodes={renderMoreOption(space)}
                    />
                );
            case 'attribute':
                let parent = [];
                let child = [];
                if(!space.attributes) return;
                for (let attribute of space.attributes) {
                    parent.push(attribute.split('|')[0]);
                    if(attribute.split('|')[1])
                    child.push(attribute.split('|')[1]);
                }

                return (
                    <div className="SpaceAttribute isOverFlow">
                        <div className="Customer TextEllipsis Body_16pt">{parent[0]}</div>
                        <div className="Separator Body_14pt">|</div>
                        <div className="Machine TextEllipsis Body_16pt">{child.join(',')}</div>
                    </div>
                );
            default:
                return (<></>);
        }
    };

    const renderMoreOption = space => {
        let result = [];
        result.push({
            title: <span className="Body1">Detail</span>,
            onClick: () => handleDetailClick(space),
        });
        if (
            currentUser.data.is_system_admin ||
            currentUser.data.is_company_admin ||
            space.creator_id === currentUser.data.id
        ) {
            result.push({
                title: <span className="Body1 DeleteBtn">Delete</span>,
                onClick: () => handleDeleteClick(space),
            });
        }
        return result;
    };

    return (
        <>
            <TableLayout
                columns={columns}
                selectedRow={selectedRow}
                pageParam={pageParam}
                handleChangePage={handleChangePage}
                dataSet={spaceList}
                onRowClick={handleRowClick}
                renderContent={renderSpaceTableContent}
            />
            <ConfirmMessage
                isOpen={isDeleteModalOpen}
                onClose={handleDeleteModalClose}
                title="Delete"
                message="Would you like to delete the space?"
                onCancel={handleDeleteModalClose}
                onConfirm={() => handleDeleteSpace(selectedSpace)}
                confirmButtonText="Delete"
            />
        </>
    );
}

export default LobbyTable;
