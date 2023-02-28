import * as React from 'react';
import '../Style/Contents.css';
import { setContentsPage } from '../../../actions';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import * as commonTypes from '../type';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../../Common/ETC/UserAvatar';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import { getLocalTime } from '../../../utils/getLocalTime';
import { getBase64Async } from '../../../utils/getBase64Async';
import numberFormatter from '../../../utils/numberFormatter';
import ContentIcon from '../../Common/ETC/ContentIcon';
import TableLayout from '../../Common/ETC/TableLayout';
import OptionDropDown from '../../Common/ETC/OptionDropDown';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import ModalFrame from './ModalFrame';
import InfoNotification from '../../Common/ETC/InfoNotification';

import axios from 'axios';

const ContentTable = props => {
    const dispatch = useDispatch();
    const { onRowClick, onRowDoubleClick, selectedRow, onSearchContents, getPrivacyLevelUUID } = props;
    const contents = useSelector(state => state.contents.contents);
    const page = useSelector(state => state.contents.page);
    const currentUser = useSelector(state => state.current_user);
    const columnList = commonTypes.COLUMN_LIST;
    const [isRightOptionOpen, setIsRightOptionOpen] = React.useState(false);
    const [anchor, setAnchor] = React.useState(null);
    const [selectedContent, setSelectedContent] = React.useState({});
    const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
    const [isRenameModalOpen, setIsRenameModalOpen] = React.useState(false);
    const [newTitle, setNewTitle] = React.useState('');
    const [notification, setNotification] = React.useState({
        open: false,
        success: undefined,
        text: ''
    })

    React.useEffect(async () => {
        return () => { };
    }, [contents]);

    const checkSpacePrivacy = privacyLevel => {
        switch (privacyLevel) {
            case 'PRIVATE':
                return <PrivateIcon color="#B8BEC5" size={16} />;
            case 'PUBLIC':
                return <PublicIcon color="#B8BEC5" size={16} />;
            default:
                return '';
        }
    };

    const handleContentClick = (content) => {
        onRowClick(content);
    };

    const onIsSelected = id => { };

    const handleChangePage = value => {
        dispatch(setContentsPage(value))
    };

    const handleRightClick = (e, content) => {
        e.preventDefault();
        if (currentUser.data.is_system_admin || currentUser.data.id === content.creator_id) {
            setSelectedContent(content);
            setNewTitle(content.title);
            setIsRightOptionOpen(true);
            setAnchor({
                top: e.clientY,
                left: e.clientX
            })
        }
    }

    const handleOptionClose = () => {
        setIsRightOptionOpen(false);
        setAnchor(null);
    }

    const handleRenameClick = () => {
        setIsRenameModalOpen(true);
    };

    const handleRenameClose = () => {
        setIsRenameModalOpen(false);
    }

    const handleChangeTitle = (e) => {
        let value = e.target.value;
        setNewTitle(value);
    }

    const handleNotificationOpen = (value) => {
        setNotification({ ...notification, open: value });
    }

    const handleSaveTitle = async () => {
        const { description, id, thumbnail_url, type, privacy_level } = selectedContent;
        const thumbnailBase64 = await fetch(thumbnail_url);
        const thumbnailBlob = await thumbnailBase64.blob();

        const data = {
            title: newTitle,
            description,
            privacy_level: getPrivacyLevelUUID(privacy_level.toLowerCase()),
            id,
            type,
            thumbnail: thumbnailBlob,
            time_updated: new Date().toUTCString(),
        };
        const request = await axios.put('/api/resource', data, await checkTokenExpire());
        const { is_success } = request.data;
        if (is_success) {
            setNotification({ open: true, success: true, text: 'Name Changed!' });
            onSearchContents();
        } else {
            setNotification({ open: true, success: false, text: 'Name Change Failed!' });
            setNewTitle(selectedContent.title)
        }
        handleRenameClose();
    }

    const renderRenameContent = (
        <div className="RenameContent">
            <span className="Body2">Name</span>
            <input className="InputText" value={newTitle} onChange={(e) => handleChangeTitle(e)} />
        </div>
    )

    const renderRenameAction = (
        <div className="RenameAction">
            <button className="CancelBtn ButtonText4" onClick={handleRenameClose}>Cancel</button>
            <button className="SaveBtn ButtonText3" onClick={handleSaveTitle}>Save</button>
        </div>
    );


    const handleDeleteClick = () => {
        setIsDeleteModalOpen(true);
    }

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    }

    const handleDeleteContent = async content => {
        const request = await axios.delete('/api/resource', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: content.id },
        });
        const { is_success } = request.data;
        if (is_success) {
            onSearchContents();
        }
        handleDeleteModalClose();
    }

    const renderMoreOption = () => {
        let result = [];
        result.push({
            title: <span className="Body1">Rename</span>,
            onClick: () => handleRenameClick()
        });
        if (currentUser.data.is_system_admin || currentUser.data.id === selectedContent.creator_id) {
            result.push({
                title: <span className="Body1 DeleteBtn">Delete</span>,
                onClick: () => handleDeleteClick()
            })
        };
        return result;
    }

    const renderContentTable = (column, content) => {
        switch (column.id) {
            case 'title':
                return (
                    <div className="Title isOverFlow">
                        {(content.thumbnail_url || (content.type === 'image' && content.url)) ?
                            <img src={content.type === 'image' ? content.url : content.thumbnail_url} alt="thumbnail_image" style={{ width: '24px', height: '24px' }} cross-origin="use-credentials" />
                            :
                            <div className="ContentIconBox">
                                <ContentIcon type={content.type} size={24} />
                            </div>
                        }
                        <span className="TextEllipsis Body1" style={{ marginLeft: '3px' }}>{content.title}</span>
                        <div className="PrivacyIcon">
                            {checkSpacePrivacy(content.privacy_level)}
                        </div>
                    </div>
                );
            case 'company':
                return (
                    <div className="CompanyName isOverFlow" >
                        <p className="TextEllipsis Body1">{content.company_name}</p>
                    </div>
                );
            case 'owner':
                return (
                    <div className="Creator">
                        <UserAvatar
                            user={{
                                first_name: content.first_name,
                                last_name: content.last_name,
                                profile_url: content.profile_url,
                            }}
                            size={40}
                        />
                    </div>
                );
            case 'time_created':
                return (
                    <div className="CreatedTime isOverFlow">
                        <span className="TextEllipsis Body1">
                            {getLocalTime(content.time_created).daysAgo}
                        </span>
                    </div>
                );
            case 'size':
                let size = numberFormatter(content['size'], 2);
                return (
                    <div className="ContentSize">
                        <span className="Body1">{size != 0 ? size : '-'}</span>
                    </div>
                )
        }
    };

    return (
        <>
            <TableLayout columns={columnList} selectedRow={selectedRow} pageParam={page} handleChangePage={handleChangePage}
                dataSet={contents} renderContent={renderContentTable} onRowClick={handleContentClick} onRightClick={handleRightClick}
            />
            <OptionDropDown childNodes={renderMoreOption()} anchorMouse={anchor} isMoreOptions={isRightOptionOpen} closeMoreOptions={handleOptionClose}
                horizontalBoxPosition="left" width={'172px'} />
            <ConfirmMessage isOpen={isDeleteModalOpen} onClose={handleDeleteModalClose}
                title="Delete" message="Would you like to delete the content?"
                onCancel={handleDeleteModalClose} onConfirm={() => handleDeleteContent(selectedContent)}
                confirmButtonText="Delete"
            />
            <ModalFrame isOpen={isRenameModalOpen} title="Rename" contents={renderRenameContent} isClose={false} isRightClose={false}
                onClick={handleRenameClose} onConfirm={null} isHeader={true} action={renderRenameAction} confirmButtonText={''}
                width={'648px'} isBackDrop={false} />
            <InfoNotification text={notification.text}
                isOpen={notification.open}
                isSuccess={notification.success}
                onOpen={handleNotificationOpen} />
        </>
    );
};

export default ContentTable;
