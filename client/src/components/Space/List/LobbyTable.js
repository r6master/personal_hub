import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import * as types from '../type';
import axios from 'axios';
import TableLayout from '../../Common/ETC/TableLayout';
import PrivacyLevel from '../../Common/Icon/PricavyLevel';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import { findCustomSetting, findAlternativeName } from '../../../utils/custom'

function LobbyTable(props) {
    const {
        spaces,
        onRowClick,
        selectedRow,
        onRefresh,
        pageParam,
        handleChangePage,
        customSettings,
    } = props;

    const {display} = useDisplay()
    const currentUser = useSelector(state => state.current_user);
    const spaceList = spaces;

    const [columns, setColumns] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedSpace, setSelectedSpace] = useState('');

    useEffect(() => {
        //현재 화면에서 가용한 컬럼 구성
        if(!customSettings) {
            //일반적인 렌더링
            if(display === 'mobile') {
                setColumns(types.COLUMNS_SPACE_MOBILE);
            } else {
                setColumns(types.COLUMNS_SPACE);
            }
        } else {
            //커스텀 렌더링
        }
    }, []);

    const handleDetailClick = space => {
        onRowClick(space);
    };

    const handleDeleteClick = space => {
        setSelectedSpace(space);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    }

    const handleRowClick = (space) => {
        onRowClick(space);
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
    };

    const renderSpaceTableContent = (column, space) => {
        switch (column.id) {
            case 'title':
                return (
                    <div className="Title isOverFlow">
                        <span className="TextEllipsis Body_16pt">{space.title}</span>
                        <div className="PrivacyIcon">{PrivacyLevel(space.privacy_level)}</div>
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
                        childNodes={renderMoreOption(space)}
                    />
                );
            case 'attribute':
                const attribute = space.attribute.split('|');
                return (
                    <div className="SpaceAttribute isOverFlow">
                        <div className="Customer TextEllipsis Body_16pt">
                            {attribute[0]}
                        </div>
                        <div className="Separator Body_14pt">
                        |
                        </div>
                        <div className="Machine TextEllipsis Body_16pt">
                            {attribute[1]}
                        </div>
                    </div>
                )
                default: 
                return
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
                columns={display === 'mobile' ? types.COLUMNS_SPACE_MOBILE : types.COLUMNS_SPACE}
                selectedRow={selectedRow}
                pageParam={pageParam}
                handleChangePage={handleChangePage}
                dataSet={spaceList}
                onRowClick={handleRowClick}
                renderContent={renderSpaceTableContent}
                emptyMessage={'There is no space yet. Please create space.'}
            />
            <ConfirmMessage isOpen={isDeleteModalOpen} onClose={handleDeleteModalClose}
                title="Delete" message="Would you like to delete the space?"
                onCancel={handleDeleteModalClose} onConfirm={() => handleDeleteSpace(selectedSpace)}
                confirmButtonText="Delete"
            />
        </>
    );
}

export default LobbyTable;
