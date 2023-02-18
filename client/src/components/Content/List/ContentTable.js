import * as React from 'react';
import '../Style/Contents.css';
import { setContentsPage, deleteResource } from '../../../actions';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
import { useDispatch, useSelector } from 'react-redux';
import { Table, TableHead, TableCell, TableRow, TableBody, TableContainer } from '@mui/material';
import UserAvatar from '../../Common/ETC/UserAvatar';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import { getLocalTime } from '../../../utils/getLocalTime';
import numberFormatter from '../../../utils/numberFormatter';
import ContentIcon from '../../Common/ETC/ContentIcon';
import Pagination from '../../Common/ETC/Pagination';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import axios from 'axios';

const columnEllipsis = {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    maxWidth: '50px',
};

const columnList = [
    {
        id: 'title',
        label: 'Title',
        minWidth: 300,
        maxWidth: 300,
        width: '27%',
        align: 'left',
    },
    {
        id: 'company',
        label: 'Company',
        minWidth: 150,
        maxWidth: 150,
        width: '23%',
        align: 'center',
    },
    {
        id: 'owner',
        label: 'Owner',
        maxWidth: 80,
        minWidth: 100,
        width: '15%',
        align: 'center',
    },
    {
        id: 'created',
        label: 'Created at',
        maxWidth: 150,
        minWidth: 150,
        width: '15%',
        align: 'center',
    },
    {
        id: 'size',
        label: 'Size',
        maxWidth: 100,
        minWidth: 100,
        width: '15%',
        align: 'center',
    },
    {
        id: 'more_option',
        label: '',
        minWidth: 32,
        maxWidth: 50,
        width: '5%',
        align: 'center',
    },
];

const ContentTable = props => {
    const dispatch = useDispatch();
    const { onRowClick, onRowDoubleClick, onSearchContents, onNotificationOpen } = props;
    const contents = useSelector(state => state.contents.contents);
    const selectedContent = useSelector(state => state.resources.resource);
    const page = useSelector(state => state.contents.page);
    const ref = React.useRef(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);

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

    React.useEffect(async () => {
        return () => { };
    }, [contents]);

    const checkSpacePrivacy = privacyLevel => {
        switch (privacyLevel) {
            case 'PRIVATE':
                return <PrivateIcon color="#B8BEC5" />;
            case 'PUBLIC':
                return <PublicIcon color="#B8BEC5" />;
            default:
                return '';
        }
    };

    const handleContentClick = (e, content) => {
        onRowClick(e, content);
    };

    const onIsSelected = id => { };

    const handleChangePage = value => {
        dispatch(setContentsPage(value))
    };

    const renderTableCell = content => {
        return (
            <>
                <TableCell key={'title'} align={'left'} sx={columnEllipsis}>
                    <div className="TableCellContent">
                        <ContentIcon type={content.type} size={24} />
                        <span className="TableCellTitle Body1">{content['title']}</span>
                        <div className="PrivacyIcon">
                            {checkSpacePrivacy(content.privacy_level)}
                        </div>
                    </div>
                </TableCell>
                <TableCell key={'company_name'} align={'center'} sx={columnEllipsis}>
                    <span className="Body1">{content['company_name']}</span>
                </TableCell>
                <TableCell key={'creator'} align="center">
                    <div className="AvatarFrame">
                        <UserAvatar
                            user={{
                                first_name: content.first_name,
                                last_name: content.last_name,
                                profile_url: content.profile_url,
                            }}
                            size={36}
                        />
                    </div>
                </TableCell>
                <TableCell key={'created'} align="center">
                    {getLocalTime(content.time_created).daysAgo}
                </TableCell>
                <TableCell key={'size'} align="center">
                    <span className="Body1">{numberFormatter(content['size'], 2)}</span>
                </TableCell>
                <TableCell key={'more_option'} align="center">
                    <MoreOptionDropDown onMoreOptionClick={() => onRowClick(null, content)} childNodes={renderMoreOption(content)} />
                </TableCell>

            </>
        );
    };

    const renderMoreOption = (content) => {
        let result = [];
        result.push(
            {
                title: <span className="Body1 DeleteBtn">Delete</span>,
                onClick: () => setIsDeleteModalOpen(true)
            },
        );
        return result
    }

    const handleDeleteContent = async (content) => {
        const request = await axios.delete('/api/resource', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: content.id },
        });
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(deleteResource(result));
            onNotificationOpen({
                open: true,
                message: 'Resource has been deleted successfully',
                type: 'success',
            });
            onSearchContents();
        } else {
            onNotificationOpen({
                open: true,
                message: 'Resource could not be deleted',
                type: 'error',
            });
        }
        setIsDeleteModalOpen(false);

    }

    const renderMessage = (content) => (
        <div className={isDeleteModalOpen ? "ConfirmMessageBack" : ''}>
            <div className={'ConfirmMessage ' + (isDeleteModalOpen ? 'openModal' : '')} ref={ref}>
                {isDeleteModalOpen ? (
                    <>
                        <div className='MessageContent'>
                            <div className="Title ButtonText1">
                                Delete
                            </div>
                            <div className="Description Body2">
                                Would you like to delete the content?
                            </div>
                        </div>
                        <div className="MessageButton">
                            <div className='ButtonText2 CancelBtn'
                                onClick={() => setIsDeleteModalOpen(false)}>
                                Cancel
                            </div>
                            <div className='ButtonText1 ConfirmBtn'
                                onClick={() => handleDeleteContent(content)}>
                                Delete
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    )



    const renderTableHeader = columnList => {
        return (
            <>
                <TableHead>
                    <TableRow>
                        {columnList.map(column => (
                            <TableCell
                                key={column.id}
                                align={column.align}
                                style={{
                                    minWidth: column.minWidth,
                                    maxWidth: column.maxWidth,
                                    width: column.width,
                                    padding: '1rem 2rem',
                                    color: '#A0ABC0',
                                }}
                            >
                                <span className="Body2">{column.label}</span>
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
            </>
        );
    };

    return (
        <>
            <div className="ContentTableLayout">
                <TableContainer sx={{ overflow: 'auto', maxHeight: '150ox' }}>
                    <Table stickyHeader size={'small'}>
                        {renderTableHeader(columnList)}
                        <TableBody>
                            {contents &&
                                contents.map(row => {
                                    const isItemSelected = onIsSelected(row.id);
                                    return (
                                        <TableRow
                                            key={row.id}
                                            sx={{ height: '68px' }}
                                            hover
                                            onClick={event => handleContentClick(event, row)}
                                            onDoubleClick={() => onRowDoubleClick(row.id, row.type)}
                                            selected={isItemSelected}
                                        >
                                            {renderTableCell(row)}
                                        </TableRow>
                                    );
                                })}
                        </TableBody>
                    </Table>
                </TableContainer>
                {page.totalPage > 0 && (
                    <Pagination page={page} onChangePage={handleChangePage} />
                )}
            </div>
            {renderMessage(selectedContent)}
        </>
    );
};

export default ContentTable;
