import * as React from 'react';
import '../Style/Contents.css';
import { setContentsPage, resetContent, setContentData } from '../../../actions';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import * as commonTypes from '../type';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../../Common/ETC/UserAvatar';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import GroupIcon from '../../Common/Icon/Group';
import { getLocalTime } from '../../../utils/getLocalTime';
import { formatDiskSize } from '../../../utils/numberFormatter';
import ContentIcon from '../../Common/ETC/ContentIcon';
import TableLayout from '../../Common/ETC/TableLayout';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import ModalFrame from './ModalFrame';
import InfoNotification from '../../Common/ETC/InfoNotification';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import axios from 'axios';

const ContentTable = props => {
    const dispatch = useDispatch();
    const { onRowClick, selectedRow, onSearchContents, getPrivacyLevelUUID, isDetailDrawerOpen } =
        props;
    const contents = useSelector(state => state.contents.contents);
    const targetContent = useSelector(state => state.contents.content);
    const page = useSelector(state => state.contents.page);
    const currentUser = useSelector(state => state.current_user);
    const columnList = isDetailDrawerOpen ? commonTypes.DETAIL_OPEN_COLUMN_LIST : commonTypes.COLUMN_LIST;
    const [anchor, setAnchor] = React.useState(null);
    const [selectedContent, setSelectedContent] = React.useState({});
    const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
    const [isRenameModalOpen, setIsRenameModalOpen] = React.useState(false);
    const [newTitle, setNewTitle] = React.useState('');
    const [notification, setNotification] = React.useState({
        open: false,
        success: undefined,
        text: '',
    });
    // const [isImgError, setIsImgError] = React.useState(false);

    React.useEffect(async () => {
        return () => {};
    }, [contents]);

    const checkSpacePrivacy = privacyLevel => {
        switch (privacyLevel) {
            case 'PRIVATE':
                return <PrivateIcon color="#B8BEC5" size={16} />;
            case 'PUBLIC':
                return <PublicIcon color="#B8BEC5" size={16} />;
            case 'GROUP':
                return <GroupIcon color="#B2B2B2" size={16} />
            default:
                return '';
        }
    };

    const handleContentClick = content => {
        onRowClick(content);
    };

    const handleChangePage = value => {
        dispatch(setContentsPage(value));
    };

    const handleRenameClick = content => {
        setIsRenameModalOpen(true);
        setSelectedContent(content);
        setNewTitle(content.title);
    };

    const handleRenameClose = () => {
        setIsRenameModalOpen(false);
    };

    const handleChangeTitle = e => {
        let value = e.target.value;
        setNewTitle(value);
    };

    const handleNotificationOpen = value => {
        setNotification({ ...notification, open: value });
    };

    const handleSaveTitle = async () => {
        let request = null;
        if (selectedContent.type === 'bundle') {
            const { id, sub_resource, description, privacy_level, version, thumbnail_url } =
                selectedContent;
            const thumbnailBase64 = await fetch(thumbnail_url);
            const thumbnailBlob = await thumbnailBase64.blob();
            const data = {
                id,
                sub_resource,
                title: newTitle,
                description,
                privacy_level : getPrivacyLevelUUID(privacy_level.toLowerCase()),
                version,
                thumbnail: thumbnailBlob,
                is_edit_thumbnail: false,
                is_edit_sub_content: false,
            };
            request = await axios.put('/api/bundle_resource', data, await checkTokenExpire());
        } else {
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
            request = await axios.put('/api/resource', data, await checkTokenExpire());
        }
        const { is_success } = request.data;
        if (is_success) {
            setNotification({ open: true, success: true, text: 'Name Changed!' });
            dispatch(setContentData({ ...targetContent, title: newTitle }));

            onSearchContents();
        } else {
            setNotification({ open: true, success: false, text: 'Name Change Failed!' });
            setNewTitle(selectedContent.title);
        }
        handleRenameClose();
    };

    const renderRenameContent = (
        <div className="RenameContent">
            <span className="Body2">Name</span>
            <input
                className="InputText"
                value={newTitle}
                onChange={e => handleChangeTitle(e)}
                autoFocus
                onFocus={e => {
                    const lastDot = e.target.value.lastIndexOf('.');
                    e.target.setSelectionRange(0, lastDot);
                }}
            />
        </div>
    );

    const renderRenameAction = (
        <div className="RenameAction">
            <button className="CancelBtn ButtonText4" onClick={handleRenameClose}>
                Cancel
            </button>
            <button className="SaveBtn ButtonText3" onClick={handleSaveTitle}>
                Save
            </button>
        </div>
    );

    const handleDeleteClick = content => {
        setIsDeleteModalOpen(true);
        setSelectedContent(content);
    };

    const handleDeleteModalClose = () => {
        setIsDeleteModalOpen(false);
    };

    const handleDeleteContent = async content => {
        let request = null;
        if (content.type === 'bundle') {
            request = await axios.delete(
                '/api/bundle_resource',
                {
                    headers: { Authorization: `Bearer ${fetchToken()}` },
                    data: { id: content.id },
                },
                await checkTokenExpire(),
            );
        } else {
            request = await axios.delete('/api/resource', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { id: content.id },
            });
        }
        const { is_success } = request.data;
        if (is_success) {
            onSearchContents();
            dispatch(resetContent());
        }
        handleDeleteModalClose();
    };

    const renderMoreOption = content => {
        let result = [];
        result.push({
            title: <span className="Body1">Detail</span>,
            onClick: () => onRowClick(content),
        });
        if (
            content &&
            (currentUser.data.is_system_admin ||
                currentUser.data.is_company_admin ||
                content.creator_id === currentUser.data.id)
        ) {
            result.push({
                title: <span className="Body1">Rename</span>,
                onClick: () => handleRenameClick(content),
            })
            result.push({
                title: <span className="Body1 DeleteBtn">Delete</span>,
                onClick: () => handleDeleteClick(content),
            });
        }
        return result;
    };

    const renderContentTable = (column, content) => {
        switch (column.id) {
            case 'title':
                return (
                    <div className="Title isOverFlow">
                        <div className="ContentIconBox">
                            <ContentIcon type={content.type} size={24} />
                        </div>
                        <p className="TextEllipsis Body1" style={{ marginLeft: '3px' }}>
                            {content.title}
                        </p>
                        <div className="PrivacyIcon">
                            {checkSpacePrivacy(content.privacy_level)}
                        </div>
                    </div>
                );
            case 'company':
                return (
                    <div className="CompanyName isOverFlow">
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
                        <p className="TextEllipsis Body1">
                            {getLocalTime(content.time_created).daysAgo}
                        </p>
                    </div>
                );
            case 'size':
                let size = formatDiskSize(content['size'], 1);
                return (
                    <div className="ContentSize isOverFlow">
                        <p className="TextEllipsis Body1">{content['size'] ? size : '-'}</p>
                    </div>
                );

            case 'more_option':
                return (
                    <MoreOptionDropDown
                        onMoreOptionClick={() => {}}
                        childNodes={renderMoreOption(content)}
                    />
                );
        }
    };

    return (
        <>
            <TableLayout
                columns={columnList}
                selectedRow={selectedRow}
                pageParam={page}
                handleChangePage={handleChangePage}
                dataSet={contents}
                renderContent={renderContentTable}
                onRowClick={handleContentClick}
            />
            <ConfirmMessage
                isOpen={isDeleteModalOpen}
                onClose={handleDeleteModalClose}
                title="Delete"
                message="Would you like to delete the content?"
                onCancel={handleDeleteModalClose}
                onConfirm={() => handleDeleteContent(selectedContent)}
                confirmButtonText="Delete"
            />
            <ModalFrame
                isOpen={isRenameModalOpen}
                title="Rename"
                contents={renderRenameContent}
                isClose={false}
                isRightClose={false}
                onClick={handleRenameClose}
                onConfirm={null}
                isHeader={true}
                action={renderRenameAction}
                confirmButtonText={''}
                width={'648px'}
                isHeightLimit={false}
            />
            <InfoNotification
                text={notification.text}
                isOpen={notification.open}
                isSuccess={notification.success}
                onOpen={handleNotificationOpen}
            />
        </>
    );
};

export default ContentTable;
