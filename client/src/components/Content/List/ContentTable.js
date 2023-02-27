import * as React from 'react';
import '../Style/Contents.css';
import { setContentsPage } from '../../../actions';
import * as commonTypes from '../type';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../../Common/ETC/UserAvatar';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import { getLocalTime } from '../../../utils/getLocalTime';
import numberFormatter from '../../../utils/numberFormatter';
import ContentIcon from '../../Common/ETC/ContentIcon';
import TableLayout from '../../Common/ETC/TableLayout';
import OptionDropDown from '../../Common/ETC/OptionDropDown';

const ContentTable = props => {
    const dispatch = useDispatch();
    const { onRowClick, onRowDoubleClick, selectedRow } = props;
    const contents = useSelector(state => state.contents.contents);
    const page = useSelector(state => state.contents.page);
    const currentUser = useSelector(state => state.current_user);
    const columnList = commonTypes.COLUMN_LIST;
    const [isRightOptionOpen, setIsRightOptionOpen] = React.useState(false);
    const [anchor, setAnchor] = React.useState(null);
    const [selectedContent, setSelectedContent] = React.useState({});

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
        console.log(e)
        setSelectedContent(content);
        setIsRightOptionOpen(true);
        setAnchor({
            top: e.clientY,
            left: e.clientX
        })
        console.log('right')
        console.log(content)
    }

    const handleOptionClose = () => {
        setIsRightOptionOpen(false);
        setAnchor(null);
    }

    const handleRenameClick = (content) => {
        console.log('rename')
    };

    const handleDeleteClick = (content) => {
        console.log('delete')
    }

    const renderMoreOption = () => {
        let result = [];
        result.push({
            title: <span className="Body1">Rename</span>,
            onClick: () => handleRenameClick(selectedContent)
        });
        if (currentUser.data.is_system_admin || currentUser.data.id === selectedContent.creator_id) {
            result.push({
                title: <span className="Body1 DeleteBtn">Delete</span>,
                onClick: () => handleDeleteClick(selectedContent)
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
        </>
    );
};

export default ContentTable;
