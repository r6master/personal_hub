import React from 'react';
import Highlighter from 'react-highlight-words';
import '../../Style/Spaces.css';
import styles from '../../Style/Space.module.css'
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
    setSpaceCapturedContent,
} from '../../../../actions';
import TriggerMention from './TriggerMention';
import { notifyDeleteNote, notifyAddNoteThread } from '../../socket';
import { checkTokenExpire } from '../../../../utils/auth';
import axios from 'axios';
import useDisplay from '../../../../utils/CustomHooks/useDisplay';
import AddNoteBox from './AddNoteBox';

const Notes = props => {
    const { setIsNoteCapture, setIsNotes, isControl, setNotificationStatus, isSplitView } = props;
    const dispatch = useDispatch();
    const {display} = useDisplay()
    const beforeHistoryNote = React.useRef({});

    const spaceActiveContent = useSelector(state => state.space.active_content);
    const spaceInfo = useSelector(state => state.space.info)
    // const notes = useSelector(state => state.space.notes);
    const space = useSelector(state => state.space);
    const contents = useSelector(state => state.space.contents);
    const currentUser = useSelector(state => state.current_user.data);

    const [isAddMode, setIsAddMode] = React.useState(false);
    const [isEditMode, setIsEditMode] = React.useState(false);
    const [isImgError, setIsImgError] = React.useState(false);
    const [isThreadMode, setIsThreadMode] = React.useState(false);
    const [noteOptionStatus, setNoteOptionStatus] = React.useState({
        deleteModalOpen: false,
        note: null,
    });
    const [reply, setReply] = React.useState('');
    const [mentionList, setMentionList] = React.useState([]);
    const [isSend, setIsSend] = React.useState(true);
    const replyScrollRef = React.useRef(null);





    React.useEffect( () => {
        const handleNoteUpdate = async () => {
            const newNoteList = space.notes?.data?.filter(el => el.is_read === false);
            if (newNoteList.length > 0) {
                //FIXME: 사이드바 노트 읽기 버튼이랑 중간에 노트 입력됐을때 읽기처리랑 중복됨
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
        }
        handleNoteUpdate()
        if (isThreadMode) {
            handleNoteReplyRead(space.notes.selected_note);
            if (replyScrollRef.current) {
                replyScrollRef.current.scrollTop = replyScrollRef.current.scrollHeight;
            }
        }
    }, [space.notes?.data]);

    const isDisabled = () => {
        const contentType = contents.find(element => element.info.id === spaceActiveContent)?.info.type;
        const isBundleContent = contentType === 'bundle' ? true : false

        if(isBundleContent || !isControl || isSplitView){
            return true
        }
        return false
    }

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
        if (space.notes.selected_note) beforeHistoryNote.current = space.notes.selected_note;
        dispatch(setSpaceSelectedNote(note.id));
        setNoteOptionStatus({ ...noteOptionStatus, note: note });
        setIsEditMode(true);
    };

    const handleCloseNotes = () => {
        setIsNotes(false);
        dispatch(resetSpaceSelectedNote());
    };

    const handleNoteReplyRead = async data => {
        if (!data) return;
        const id = data.id;
        const note = space.notes.data.filter(el => el.id === id)[0];
        const threads = note.thread.data;
        const newReplyList = threads.filter(thread => thread.is_read === false);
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
        beforeHistoryNote.current = space.notes.selected_note;
        dispatch(setSpaceSelectedNote(note.id));
        handleNoteReplyRead(note);
        setNoteOptionStatus({ ...noteOptionStatus, note: note });
    };

    const handleThumbnailClick = note => {
        if (space.notes.selected_note && space.notes.selected_note.id && space.notes.selected_note.id === note.id) {
            dispatch(resetSpaceSelectedNote());
        } else {
            dispatch(setSpaceSelectedNote(note.id));
        }
    };

    const renderMoreOption = (note, isThread) => {
        let isEditPossible =
            currentUser.id === note.create_by.id 
        //     || currentUser.is_system_admin ? true : false;

        // if(!isEditPossible && currentUser.is_company_admin){
        //     isEditPossible = space.info.company_id === currentUser.company_id ? true : false;
        // }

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

    const renderMentionDisplay = data => {
        let list = [];
        let newData = data;
        const reg = new RegExp(/\\\@.*?\\\@/, 'g');
        const mentionUsers = data.match(reg);
        if (mentionUsers) {
            for (let mention of mentionUsers) {
                const name = mention.substring(2, mention.length - 2);
                let str = `\\\\@${name}\\\\@`;
                const regexAll = new RegExp(str, 'g');
                newData = newData.replaceAll(regexAll, `@${name}`);
                list.push(`@${name}`);
            }
        }
        return (
            <Highlighter
                className="InputText"
                highlightClassName="MentionDisplay"
                searchWords={list}
                textToHighlight={newData}
            />
        );
    };

    const renderList = () => {
        let result = [];
        result = space.notes.data.map(note => {
            // const { fullDateTime } = getLocalTime(note.time_created);
  
            return (
                <div key={note.id} className="Note">
                    {/* <div className="Info"> */}
                        <div className={styles.CreatorAvatar}>
                            <UserAvatar
                                user={{
                                    first_name: note.create_by.first_name,
                                    last_name: note.create_by.last_name,
                                    profile_url: note.create_by.profile_url,
                                }}
                                size={38}
                            />
                        </div>
                        {/* <div className={styles.InfoBox}> */}
                         <div className={styles.NoteItemContainer}>
                        <div className="InfoText">
                            <label className="Label_L3 NoteName">{`${note.create_by.first_name} ${note.create_by.last_name}`}</label>
                            <label className="Label_L4 NoteDate">
                                {getLocalTime(note.time_created).daysAgo}
                            </label>

                        </div>
                        {(note.thumbnail_url || note.url) && <div className="Title">
                        <ContentIcon type={note.type} size={24} />
                        <label className="Caption1 TextEllipsis">{note.title}</label>
                    </div>}
                        {/* </div> */}
       
                    {/* </div> */}
                   
                    {(!note.thumbnail_url || !note.url) ? null : <div
                        className={
                            'Thumbnail ' +
                            (isImgError === true || !note.url ? 'ThumbnailNone ' : '')
                        }
                        onClick={() => handleThumbnailClick(note)}
                    >
                        <img
                            src={note.thumbnail_url ? note.thumbnail_url : note.url}
                            alt='note'
                            onError={e => {
                                e.onError = null;
                                setIsImgError(true);
                                e.target.style = 'display: none';
                            }}
                        />
                        {note.id === space.notes.selected_note?.id ? (
                            <div className="SelectNote">
                                <div className="CheckIcon">
                                    <CheckCircle />
                                </div>
                            </div>
                        ) : null}
                    </div>}
                    <div className="NoteDescription" onClick={() => handleThreadOpen(note)}>
                        {renderMentionDisplay(note.description)}
                    </div>
                    {note.audio_url ? <div className='AudioControl'>
                        <audio src={note.audio_url} controls></audio>
                    </div> : null}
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
                            <span
                                className={
                                    'Body1 ' +
                                    (note.thread.count_unread > 0 ? 'UnreadCount' : 'DefaultCount')
                                }
                            >
                                {note.thread.count} reply
                            </span>
                            <span className="ReplyLastTime Body2">
                                {getLocalTime(note.thread.time_last_thread).daysAgo}
                            </span>
                        </div>
                    ) : null}
                    </div>
                    <div className={styles.MoreOption}>
                        <MoreOptionDropDown
                            onMoreOptionClick={() => {}}
                            childNodes={renderMoreOption(note, true)}
                            margin={'8px 0px 0px 0px'}
                        />
                        </div>
                </div>
            );
        });
        return result;
    };

    const handleAddNote = () => {
        if (contents.length > 0) {
            setIsAddMode(true);
            setIsNoteCapture(true);
            dispatch(setSpaceCapturedContent(space.contents[0].space_content_id));
        } else {
            setNotificationStatus({
                success: false,
                open: true,
                text: 'You need at least one content to create note',
            });
        }
    };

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
            let userList = li.map(el => el.key);
            if (userList) {
                setIsSend(false);
                await axios.post(
                    '/api/note_mention',
                    { space_id: spaceInfo.id, users: userList },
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
        setMentionList([]);
        setIsSend(true);
    };

    const renderThreadReply = threads => {
        let result = [];
    

        const threadList = threads.reduce((acc, cur) => {
            const x = acc.find(item => item.id === cur.id);
            if (!x) {
                return acc.concat([cur]);
            } else {
                return acc;
            }
        }, []);

        for (let thread of threadList) {
            result.push(
                <div className="ReplyListItem" key={thread.id}>
                    <div className="ReplyListItemInfo">
                        <div>
                            <UserAvatar
                                user={{
                                    first_name: thread.create_by.first_name,
                                    last_name: thread.create_by.last_name,
                                    profile_url: thread.create_by.profile_url,
                                }}
                                size={38}
                            />
                        </div>
                        <div className="InfoText">
                            <label className="Caption1 NoteName">
                                {thread.create_by.first_name} {thread.create_by.last_name}
                            </label>
                            <label className="Caption2 NoteDate">
                                {getLocalTime(thread.time_created).fullDateTime}
                            </label>
                        </div>
                    </div>
                    <div className="ReplyContent NoteDescription CursorDefault">
                        {renderMentionDisplay(thread.reply)}
                    </div>
                </div>,
            );
        }
        return result;
    };

    const renderNoteThread = note => {
        const { fullDateTime } = getLocalTime(note.time_created);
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
                                    first_name: note.create_by.first_name,
                                    last_name: note.create_by.last_name,
                                    profile_url: note.create_by.profile_url,
                                }}
                                size={38}
                            />
                        </div>
                        <div className="InfoText">
                            <label className="Caption1 NoteName">{`${note.create_by.first_name} ${note.create_by.last_name}`}</label>
                            <label className="Caption2 NoteDate">{fullDateTime} {note.time_updated ? '(Edited)' : null}</label>
                        </div>
                        {(currentUser.id === note.create_by.id ||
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
                    <div className="NoteDescription" onClick={() => handleThreadOpen(note)}>
                        {renderMentionDisplay(note.description)}
                    </div>
                </div>
                <div className="ReplyListContainer" ref={replyScrollRef}>
                    {renderThreadReply(note.thread.data)}
                </div>
                <div className="NoteReplyContainer">
                    <div className="NoteReplyInputBox" id="replyBox">
                        <TriggerMention
                            isSavePossible={isSend}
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
                            <Send
                                size={24}
                                color={isSend === true && reply.length > 0 ? '#3E7BFA' : '#B2B2B2'}
                            />
                        </div>
                    </div>
                </div>
            </>
        );
    };

    return (
        <>
            <div className="Notes" style={display === 'mobile' ? {width:'100%'} : null}>
                {!isEditMode && isThreadMode === true && space.notes.selected_note ? (
                    <>{renderNoteThread(space.notes.selected_note)}</>
                ) : (
                    <>
                        {isAddMode && space.notes.temp_data && space.notes.temp_data && space.notes.temp_data.file ? (
                            <AddNote
                                setIsNoteCapture={setIsNoteCapture}
                                setIsAddMode={setIsAddMode}
                                editingNote={space.notes.temp_data}
                                setNotificationStatus={setNotificationStatus}
                            />
                        ) : (
                            <>
                                {isEditMode === true ? (
                                    <EditNote
                                        setIsEditMode={setIsEditMode}
                                        note={space.notes.selected_note}
                                        setNotificationStatus={setNotificationStatus}
                                        beforeHistoryNote={beforeHistoryNote.current}
                                        resetBeforeHistoryNote={() => {
                                            beforeHistoryNote.current = null;
                                        }}
                                    />
                                ) : (
                                    <>
                                        <div className="Header">
                                            {
                                                <button
                                                    className="AddButton ButtonText3"
                                                    onClick={handleAddNote}
                                                    // disabled={true}
                                                    style={isDisabled() ? { pointerEvents:  'none' } : null}
                                                >
                                                    <PlusIcon size={24}  color={isDisabled() ? "#B4B4B4" : "#3E7BFA"} />
                                                    <label  style={{color: isDisabled() ? "#B4B4B4" : "#3E7BFA"}}>Add note</label>
                                                </button>
                                             }
                                            <CrossButton
                                                onClick={handleCloseNotes}
                                                size={24}
                                                color="#B2B2B2"
                                            />
                                        </div>
                                        <div className="NoteContainer">
                                            {space.notes.data.length !== 0 ? renderList() : null}
                                        </div>
                                        <AddNoteBox
                                        setIsNoteCapture={setIsNoteCapture}
                                        />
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


