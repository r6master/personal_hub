import React from 'react';
import '../../Style/Spaces.css';
import CrossButton from '../../../Common/Button/Cross';
import PlusIcon from '../../../Common/Icon/PlusSlim';
import AddNote from './AddNote';
import EditNote from './EditNote';
import { useSelector, useDispatch } from 'react-redux';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import CheckCircle from '../../../Common/Icon/CheckCircle';
import Edit from '../../../Common/Icon/Edit2';
import Thread from '../../../Common/Icon/Thread';
import Trash from '../../../Common/Icon/Trash2';
import Reply from '../../../Common/Icon/Reply';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import MoreOptionDropDown from '../../../Common/ETC/MoreOptionDropDown';
import ArrowLeftButton from '../../../Common/Button/ArrowLeft';
import Send from '../../../Common/Icon/Send';
import { getLocalTime } from '../../../../utils/getLocalTime';
import MessageBox from '../../../Common/Modal/MessageBox';
import {
    updateSpaceNoteRead,
    updateSpaceNoteThreadRead,
    setSpaceSelectedNote,
    resetSpaceSelectedNote,
} from '../../../../actions';
import TriggerMention from './TriggerMention';
import { notifyDeleteNote, notifyAddNoteThread } from '../../socket';
import { checkTokenExpire } from '../../../../utils/auth';
import axios from 'axios';

const Notes = props => {
    const { setisNoteCapture, setIsNotes, isControl, setNotificationStatus } = props;
    const dispatch = useDispatch();
    const [isAddMode, setIsAddMode] = React.useState(false);
    const [isEditMode, setIsEditMode] = React.useState(false);
    const notes = useSelector(state => state.space.notes);
    const contents = useSelector(state => state.space.contents);
    const [isImgError, setIsImgError] = React.useState(false);
    const currentUser = useSelector(state => state.current_user.data);
    const [isThreadMode, setIsThreadMode] = React.useState(false);
    const beforeHistoryNote = React.useRef({});
    const [noteOptionStatus, setNoteOptionStatus] = React.useState({
        deleteModalOpen: false,
        note: null,
    });
    const [reply, setReply] = React.useState('');
    const [mentionList, setMentionList] = React.useState([]);
    const space = useSelector(state => state.space);
    const [isSend, setIsSend] = React.useState(false);

    const [searchParam, setSearchParam] = React.useState({
        company_id: null,
        status: 'all',
        keyword: '',
        sort_key: 'first_name',
        sort_order: 'asc',
    });
    const [userList, setUserList] = React.useState([]);

    React.useEffect(async () => {
        if (currentUser.company_id) {
            setSearchParam({ ...searchParam, company_id: currentUser.company_id });
        }
        await fetchUsers(searchParam);
    }, []);

    const fetchUsers = async searchOption => {
        const request = await axios.get(
            `/api/company_user?company_id=${searchOption.company_id}&status=${
                searchOption.status.type
            }&keyword=${searchOption.keyword}&sort_key=${searchOption.sort_key}&sort_order=${
                searchOption.sort_order
            }&page=${0}&limit=${5}`,
            await checkTokenExpire(),
        );

        const { is_success, result } = request.data;
        if (is_success) {
            setUserList(result.users);
        }
    };

    React.useEffect(async () => {
        const newNoteList = notes?.data?.filter(el => el.isRead === false);
        if (newNoteList.length > 0) {
            const notes = newNoteList.map(el => el.id);
            const request = await axios.put(
                `/api/note_read`,
                { notes: notes },
                await checkTokenExpire(),
            );
            const { is_success } = request.data;
            if (is_success) {
                dispatch(updateSpaceNoteRead(notes));
            }
        }

        if(isThreadMode){
            handleNoteReplyRead(notes.selectedNote)
        }

    }, [notes?.data]);

    const handleNoteDeleteClick = note => {
        setNoteOptionStatus({ deleteModalOpen: true, note: note });
    };

    const handleNoteDeleteModalClose = () => {
        setNoteOptionStatus({ deleteModalOpen: false, note: null });
    };

    const handleDeleteNote = () => {
        setNoteOptionStatus({ ...noteOptionStatus, deleteModalOpen: false });
        notifyDeleteNote({ id: noteOptionStatus.note.id });
    };

    const handleNoteEditClick = note => {
        if (notes.selectedNote) beforeHistoryNote.current = notes.selectedNote;
        dispatch(setSpaceSelectedNote(note.id));
        setNoteOptionStatus({ ...noteOptionStatus, note: note });
        setIsEditMode(true);
    };

    const handleCloseNotes = () => {
        setIsNotes(false);
    };

    const handleNoteReplyRead = async data => {
        if (!data) return;
        const id = data.id;
        const note = notes.data.filter(el => el.id === id)[0];
        const threads = note.thread.data;
        const newReplyList = threads.filter(thread => thread.isRead === false);
        if (newReplyList.length > 0) {
            const reply = newReplyList.map(el => el.id);
            const request = await axios.put(
                `/api/note_thread_read`,
                { threads: reply },
                await checkTokenExpire(),
            );
            const { is_success } = request.data;
            if (is_success) {
                dispatch(updateSpaceNoteThreadRead(id));
            }
        }
    };

    const handleThreadOpen = note => {
        setIsThreadMode(true);
        beforeHistoryNote.current = notes.selectedNote;
        dispatch(setSpaceSelectedNote(note.id));
        handleNoteReplyRead(note);
        setNoteOptionStatus({ ...noteOptionStatus, note: note });
    };

    const handleThumbnailClick = note => {
        if (notes.selectedNote && notes.selectedNote.id && notes.selectedNote.id === note.id) {
            dispatch(resetSpaceSelectedNote());
        } else {
            dispatch(setSpaceSelectedNote(note.id));
        }
    };

    const renderMoreOption = (note, isThread) => {
        const isEditPossible =
            currentUser.id === note.openBy.id ||
            currentUser.is_system_admin ||
            currentUser.is_company_admin;
        let result = [];
        if (isThread === true) {
            result.push({
                title: (
                    <div className="NoteOption">
                        <Thread color="#4C4C4C" size={20} />
                        <span className="Body1 OptionText">Thread</span>
                    </div>
                ),
                onClick: () => handleThreadOpen(note),
            });
            if (isEditPossible === true) {
                result.push({
                    title: <div className="NoteOptionSeparation" />,
                    onClick: null,
                });
            }
        }
        if (isEditPossible === true) {
            result.push(
                {
                    title: (
                        <div className="NoteOption">
                            <Edit color="#4C4C4C" size={20} />
                            <span className="Body1 OptionText">Edit</span>
                        </div>
                    ),
                    onClick: () => handleNoteEditClick(note),
                },
                {
                    title: (
                        <div className="NoteOption">
                            <Trash color="#FF6565" size={20} />
                            <span className="Body1 DeleteText">Delete</span>
                        </div>
                    ),
                    onClick: () => handleNoteDeleteClick(note),
                },
            );
        }
        return result;
    };

    // 수정 필요
    const renderDescription = note => {
        let result = [];
        let data = note.description;
        const reg = new RegExp(/\\\@.*?\\\@/, 'g');
        const mentionUsers = data.match(reg);
        if (mentionUsers) {
            for (let user of mentionUsers) {
                let tmp = user.substring(2, user.length - 2);
                if (result.length > 0) {
                    for (let j = 0; j < result.length; j++) {
                        let tmpList = [];
                        if (typeof result[j] === 'string' && result[j].includes(user)) {
                            const l = result[j].split(user);
                            for (let k = 0; k < l.length; k++) {
                                tmpList.push(l[k]);
                                if (k === l.length - 1) continue;
                                tmpList.push(<span className="NameDisplay">@{tmp}</span>);
                            }
                            result.splice(j, 1, ...tmpList);
                        }
                    }
                } else {
                    const list = data.split(user);
                    for (let i = 0; i < list.length; i++) {
                        result.push(list[i]);
                        if (i === list.length - 1) continue;

                        result.push(<span className="NameDisplay">@{tmp}</span>);
                    }
                }
            }
        } else {
            result.push(data);
        }
        return (
            <div
                readOnly
                className="NoteDescription InputText"
                onClick={() => handleThreadOpen(note)}
            >
                {result}
            </div>
        );
    };

    const renderReply = reply => {
        let result = [];
        let data = reply;
        const reg = new RegExp(/\\\@.*?\\\@/, 'g');
        const mentionUsers = data.match(reg);
        if (mentionUsers) {
            for (let user of mentionUsers) {
                let tmp = user.substring(2, user.length - 2);
                if (result.length > 0) {
                    for (let j = 0; j < result.length; j++) {
                        let tmpList = [];
                        if (typeof result[j] === 'string' && result[j].includes(user)) {
                            const l = result[j].split(user);
                            for (let k = 0; k < l.length; k++) {
                                tmpList.push(l[k]);
                                if (k === l.length - 1) continue;
                                tmpList.push(<span className="NameDisplay">@{tmp}</span>);
                            }
                            result.splice(j, 1, ...tmpList);
                        }
                    }
                } else {
                    const list = data.split(user);
                    for (let i = 0; i < list.length; i++) {
                        result.push(list[i]);
                        if (i === list.length - 1) continue;

                        result.push(<span className="NameDisplay">@{tmp}</span>);
                    }
                }
            }
        } else {
            result.push(data);
        }
        return (
            <div readOnly className="NoteDescription InputText CursorDefault">
                {result}
            </div>
        );
    };

    const renderList = () => {
        let result = [];
        result = notes.data.map(note => {
            const { fullDateTime } = getLocalTime(note.timeCreated);
            return (
                <div key={note.id} className="Note">
                    <div className="Info">
                        <div>
                            <UserAvatar
                                user={{
                                    first_name: note.openBy.name.split(' ')[0],
                                    last_name: note.openBy.name.split(' ')[1],
                                    profile_url: note.openBy.profileUrl,
                                }}
                                size={38}
                            />
                        </div>
                        <div className="InfoText">
                            <label className="Caption1 NoteName">{note.openBy.name}</label>
                            <label className="Caption2 NoteDate">
                                {fullDateTime} {note.timeUpdated ? '(Edited)' : null}
                            </label>
                        </div>
                        <MoreOptionDropDown
                            onMoreOptionClick={() => {}}
                            childNodes={renderMoreOption(note, true)}
                            margin={'8px 0px 0px 0px'}
                        />
                    </div>
                    <div className="Title">
                        <ContentIcon type={note.type} size={24} />
                        <label className="Caption1">{note.title}</label>
                    </div>
                    <div
                        className={
                            'Thumbnail ' +
                            (isImgError === true || !note.url ? 'ThumbnailNone ' : '')
                        }
                        onClick={() => handleThumbnailClick(note)}
                    >
                        <img
                            src={note.url}
                            onError={e => {
                                e.onError = null;
                                setIsImgError(true);
                                e.target.style = 'display: none';
                            }}
                        />
                        {note.id === notes.selectedNote?.id ? (
                            <div className="SelectNote">
                                <div className="CheckIcon">
                                    <CheckCircle />
                                </div>
                            </div>
                        ) : null}
                    </div>
                    {renderDescription(note)}
                    {note.thread && note.thread.count > 0 ? (
                        <div
                            className="ThreadReplyContainer"
                            onClick={() => handleThreadOpen(note)}
                        >
                            {note.thread.count_unread > 0 ? (
                                <Reply color={'#3E7BFA'} size={20} unReadColor={'#3E7BFA'} />
                            ) : (
                                <Reply color={'#4C4C4C'} size={20} />
                            )}
                            <span className={"Body1 " + (note.thread.count_unread > 0 ? "UnreadCount" : "DefaultCount")}>{note.thread.count} reply</span>
                            <span className="ReplyLastTime Body2">
                                {getLocalTime(note.thread.time_last_thread).daysAgo}
                            </span>
                        </div>
                    ) : null}
                </div>
            );
        });
        return result;
    };

    const handleAddNote = () => {
        if (contents.length > 0) {
            setIsAddMode(true);
            setisNoteCapture(true);
        } else {
            setNotificationStatus({
                success: false,
                open: true,
                text: 'You need at least one content to create note',
            });
        }
    };

    React.useEffect(() => {
        if (reply.length === 0) setIsSend(false)
        else setIsSend(true);
    }, [reply])

    const handleSaveReply = async note => {
        if (!reply || isSend === false) return;
        let tmpData = reply;
        if (mentionList) {
            const li = mentionList.reduce((acc, cur) => {
                const x = acc.find(item => item.key === cur.key);
                if (!x) {
                    return acc.concat([cur]);
                } else {
                    return acc;
                }
            }, []);
            for (let mention of li) {
                let regexAll = new RegExp(mention.value, 'g');
                tmpData = tmpData.replaceAll(regexAll, `\\${mention.value}\\@`);
            }
            let userList = mentionList.map(el => el.key);
            if (userList) {
                setIsSend(false);
                await axios.post(
                    '/api/note_mention',
                    { space_id: space.info.id, users: userList },
                    await checkTokenExpire(),
                );
            }
        }

        notifyAddNoteThread({
            note_item_id: note.id,
            creator_id: currentUser.id,
            reply: tmpData,
        });
        setReply('');
    };

    const renderThreadReply = threads => {
        let result = [];
        for (let thread of threads) {
            result.push(
                <div className="ReplyListItem" key={thread.id}>
                    <div className="ReplyListItemInfo">
                        <div>
                            <UserAvatar
                                user={{
                                    first_name: thread.createBy.firstName,
                                    last_name: thread.createBy.lastName,
                                    profile_url: thread.createBy.profileUrl,
                                }}
                                size={38}
                            />
                        </div>
                        <div className="InfoText">
                            <label className="Caption1 NoteName">
                                {thread.createBy.firstName} {thread.createBy.lastName}
                            </label>
                            <label className="Caption2 NoteDate">
                                {getLocalTime(thread.timeCreated).fullDateTime}
                            </label>
                        </div>
                    </div>
                    <span className="ReplyContent">{renderReply(thread.reply)}</span>
                </div>,
            );
        }
        return result;
    };

    const renderNoteThread = note => {
        const { fullDateTime } = getLocalTime(note.timeCreated);
        return (
            <>
                <div className="Header BorderNone">
                    <ArrowLeftButton
                        color="#B2B2B2"
                        size={24}
                        onClick={() => {
                            setIsThreadMode(false);
                            if (beforeHistoryNote.current && beforeHistoryNote.current.id) {
                                dispatch(setSpaceSelectedNote(beforeHistoryNote.current.id));
                            } else {
                                dispatch(resetSpaceSelectedNote());
                            }
                            beforeHistoryNote.current = {};
                        }}
                    />
                </div>
                <div key={note.id} className="Note ThreadContent">
                    <div className="Info">
                        <div>
                            <UserAvatar
                                user={{
                                    first_name: note.openBy.name.split(' ')[0],
                                    last_name: note.openBy.name.split(' ')[1],
                                    profile_url: note.openBy.profileUrl,
                                }}
                                size={38}
                            />
                        </div>
                        <div className="InfoText">
                            <label className="Caption1 NoteName">{note.openBy.name}</label>
                            <label className="Caption2 NoteDate">{fullDateTime}</label>
                        </div>
                        {(currentUser.id === note.openBy.id ||
                            currentUser.is_system_admin ||
                            currentUser.is_company_admin) && (
                            <MoreOptionDropDown
                                onMoreOptionClick={() => {}}
                                childNodes={renderMoreOption(note, false)}
                                margin={'8px 0px 0px 0px'}
                            />
                        )}
                    </div>
                    <div className="Title">
                        <ContentIcon type={note.type} size={24} />
                        <label className="Caption1">{note.title}</label>
                    </div>
                    {renderDescription(note)}
                </div>
                <div className="ReplyListContainer">{renderThreadReply(note.thread.data)}</div>
                <div className="NoteReplyContainer">
                    <div className="NoteReplyInputBox" id="replyBox">
                        <TriggerMention
                            users={userList}
                            value={reply}
                            setValue={setReply}
                            placeholder="Add reply..."
                            limit={150}
                            classList={{
                                root: 'ReplyInputContainer',
                                input: 'ReplyInput',
                                display: 'ReplyInputDisplay',
                            }}
                            isAutoSize={true}
                            nameList={mentionList}
                            setNameList={setMentionList}
                            mentions={[]}
                        />
                        <div
                            className="ReplySendIcon"
                            onClick={() => handleSaveReply(note)}
                            disabled={!isSend}
                        >
                            <Send size={24} color={isSend === true ? '#3E7BFA' : '#B2B2B2'} />
                        </div>
                    </div>
                </div>
            </>
        );
    };

    return (
        <>
            <div className="Notes">
                {!isEditMode && isThreadMode === true && notes.selectedNote ? (
                    <>{renderNoteThread(notes.selectedNote)}</>
                ) : (
                    <>
                        {isAddMode && notes.tempData && notes.tempData && notes.tempData.url ? (
                            <AddNote
                                setisNoteCapture={setisNoteCapture}
                                setIsAddMode={setIsAddMode}
                                editingNote={notes.tempData}
                                setNotificationStatus={setNotificationStatus}
                                users={userList}
                            />
                        ) : (
                            <>
                                {isEditMode === true ? (
                                    <EditNote
                                        users={userList}
                                        setIsEditMode={setIsEditMode}
                                        note={notes.selectedNote}
                                        setNotificationStatus={setNotificationStatus}
                                        beforeHistoryNote={beforeHistoryNote.current}
                                        resetBeforeHistoryNote={() => {
                                            beforeHistoryNote.current = null;
                                        }}
                                    />
                                ) : (
                                    <>
                                        <div className="Header">
                                            {isControl ? (
                                                <button
                                                    className="AddButton ButtonText3"
                                                    onClick={handleAddNote}
                                                >
                                                    <PlusIcon size={24} color="#3E7BFA" />
                                                    <label>Add note</label>
                                                </button>
                                            ) : (
                                                <div></div>
                                            )}
                                            <CrossButton
                                                onClick={handleCloseNotes}
                                                size={24}
                                                color="#B2B2B2"
                                            />
                                        </div>
                                        <div className="NoteContainer">
                                            {notes.data.length !== 0 ? renderList() : null}
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
            <MessageBox
                title="Delete"
                description="Would you like to delete note?"
                buttonText1={<span className="NoteDeleteBtnText">Delete</span>}
                isOpen={noteOptionStatus.deleteModalOpen}
                buttonCount={2}
                onCancel={handleNoteDeleteModalClose}
                onClick={() => handleDeleteNote(noteOptionStatus.note)}
            />
        </>
    );
};
export default Notes;
