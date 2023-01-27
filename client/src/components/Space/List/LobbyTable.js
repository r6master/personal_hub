import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AvatarGroup } from '@mui/material';

import { setSpaceData } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';
import UserAvatar from '../../Common/ETC/UserAvatar';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import MoreOption from '../../Common/Button/MoreOption';
import ConfirmMessage from './ConfirmMessage';
import * as types from './types';
import {StyledToolTip} from '../../Common/Style/CommonComponentStyle';
import axios from 'axios';

function LobbyTable(props) {
    const { onRowClick, selectedRow, onOpenSpace ,onRefresh, isSpaceInfo } = props;

    const dispatch = useDispatch();
    const dropBoxRef = useRef();
    const spaces = useSelector(state => state.spaces.spaces);
    const currentUser = useSelector(state => state.current_user);
    const columns = types.COLUMNS;

    const [isMoreOptions, setIsMoreOptions] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isToolTipShow, setIsToolTipShow] = useState(false);
    const [toolTipContent, setToolTipContent] = useState('');

    useEffect(() => {
        if (isMoreOptions) {
            document.addEventListener('click', handleClickOutside);
        }
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [isMoreOptions]);

    const handleClickOutside = e => {
        if (dropBoxRef.current && !dropBoxRef.current.contains(e.currentTarget)) {
            setIsMoreOptions(false);
        }
    };

    const handleOptionsClick = (space) => {
        onRowClick(space);
        setIsMoreOptions(!isMoreOptions);
    }

    const handleDetailClick = (space) => {
        onOpenSpace();
        dispatch(setSpaceData(space));
        setIsMoreOptions(false);
    }

    const handleDeleteClick = () => {
        setIsMoreOptions(false);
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

    const handleShowToolTip = (e) => {
        var target = e.target;
        setIsToolTipShow(false);
        setToolTipContent('');
        if (!target.matches('.isOverFlow') && !target.matches('.TextEllipsis')) return;
        if (target.scrollWidth > target.clientWidth) {
            setIsToolTipShow(true);
            setToolTipContent(target.textContent);
        }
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

    const renderTableHeader = columns.map(column => (
        <div key={column.label}
            style={{
                minWidth: column.minWidth,
                maxWidth: column.maxWidth,
                width: column.width,
                textAlign: column.align,
            }}
        >
            <label className="Body2">{column.label}</label>
        </div>
    ));

    const renderContent = (column, space) => {
        switch (column.id) {
            case 'title':
                return (
                    <div className="Title isOverFlow" style={{maxWidth: '296px'}}>
                        <span className="TextEllipsis">{space.title}</span>
                        <div className="PrivacyIcon">
                            {checkSpacePrivacy(space.privacy_level)}
                        </div>
                    </div>
                );
            case 'company_name':
                return (
                    <div className="CompanyName isOverFlow" style={{maxWidth: '150px'}}>
                        <span className="TextEllipsis">{space.company_name}</span>
                    </div>
                );
            case 'creator':
                return (
                    <div className="AvatarFrame">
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
                    <div className="CreatedTime isOverFlow" style={{maxWidth: '150px'}}>
                        <span className="TextEllipsis">
                            {getLocalTime(space.time_created).daysAgo}
                        </span>
                    </div>
                );
            case 'users':
                return (
                    <div className="AvatarFrame">
                    <AvatarGroup max={5}>
                        {space.users.map(user => (
                            <UserAvatar key={user.id} user={user} size={40} />
                        ))}
                    </AvatarGroup>
                    </div>
                );
            case 'more_option':
                return (
                    <div className="MoreOption" onClick={e=> e.stopPropagation()}>
                        <MoreOption 
                            isOpenOptions={isMoreOptions} 
                            onClick={() => handleOptionsClick(space)}
                            />
                        <div className={isMoreOptions && selectedRow === space.id
                                        ? "OptionDropDown"
                                        : "OptionDropDownNone"
                                        }
                        >
                            <div className='DropBox' ref={dropBoxRef}>
                                <div className="DropBoxItem ButtonText4" 
                                    onClick={()=> handleDetailClick(space)}>
                                        Details
                                </div>
                                { (currentUser.data.is_system_admin ||
                                    currentUser.data.is_company_admin ||
                                    space.creator_id === currentUser.data.id) ?
                                    (<>
                                        <div className="DropBoxItem ButtonText4"
                                            onClick={()=> handleDeleteClick(space)}>
                                            Delete
                                        </div>
                                        <ConfirmMessage
                                            title="Delete"
                                            description="Would you like to delete the space?"
                                            isOpen={isDeleteModalOpen}
                                            onClick={() => handleDeleteSpace(space)}
                                            onCancel={()=> setIsDeleteModalOpen(false)}
                                            buttonText="Delete"
                                        />
                                    </>) 
                                    : ''
                                }
                            </div>
                        </div>
                    </div>
                )
        }
    };

    return (
        <>
            <div className="TableHeader">
                {renderTableHeader}
            </div>
            <div className="TableBody">
                {spaces && 
                    spaces.map(space => (
                        <div key={space.id} 
                            className={"TableRow Body1 " + ((selectedRow === space.id && isSpaceInfo) ? 'SelectedRow' : '')}
                            onClick={() => handleRowClick(space)}>
                            {columns.map(column => (
                                <div className="TableCell"
                                    key={column.id}
                                    style={{
                                    minWidth: column.minWidth,
                                    maxWidth: column.maxWidth,
                                    width: column.width,
                                    }}
                                    onMouseOver={e=> handleShowToolTip(e)}
                                >  
                                {isToolTipShow ? 
                                    (   <>
                                        <StyledToolTip title={toolTipContent} arrow>
                                            {renderContent(column,space)}
                                        </StyledToolTip>
                                        </>
                                    ) : (
                                        <>
                                        {renderContent(column,space)}
                                        </>
                                    )
                                }
                                </div>
                                )
                            )}
                        </div>
                    ))
                }
            </div>
        </>
    );
}

export default LobbyTable;
