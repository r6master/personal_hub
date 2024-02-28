import React from 'react';
import styles from '../../Style/Space.module.css'; 
import ArrowLeftButton from '../../../Common/Button/ArrowLeft';

import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../../../Common/Info/UserAvatar';

import { resetSpaceSelectedNote, setSpaceSelectedNote } from '../../../../actions';
import NoteInput from './NoteInput';
import { notifyAddNoteThread } from '../../socket';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import Highlighter from 'react-highlight-words';
import Send from '../../../Common/Icon/Send';
import { formatTimePast } from '../../../../utils/formatTime';

function NoteThread({ note, beforeHistoryNote, setIsThreadMode }) {
    const dispatch = useDispatch();

    const currentUser = useSelector(state => state.current_user.data);
    const spaceInfo = useSelector(state => state.space.info);

    const [reply, setReply] = React.useState('');
    const [isSend, setIsSend] = React.useState(true);
    const [mentionList, setMentionList] = React.useState([]);

    const replyScrollRef = React.useRef(null);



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

    const handleSaveReply = async note => {
        if (!reply || isSend === false) return;
        let tmpData = reply;
        if (mentionList) {
            const li = mentionList.reduce((acc, cur) => {
                const x = acc.find(item => item.id === cur.id);
                if (!x) {
                    return acc.concat([cur]);
                } else {
                    return acc;
                }
            }, []);
            for (let mention of li) {
                // let regexAll = new RegExp(mention.name, 'g');
                tmpData = tmpData.replaceAll(`@[${mention.name}]`, `\\@${mention.name}\\@`);
            }
            let userList = li.map(el => el.id);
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
            const isSelfReply = thread.create_by.id === currentUser.id
            result.push(
                <div className={`ReplyListItem ${isSelfReply && styles.SelfReply}`} key={thread.id}>
                    <div className="ReplyListItemInfo">
                        {!isSelfReply && <div>
                            <UserAvatar
                                user={{
                                    first_name: thread.create_by.first_name,
                                    last_name: thread.create_by.last_name,
                                    profile_url: thread.create_by.profile_url,
                                }}
                                size={38}
                            />
                        </div>}
                        <div className={'ReplyBody'}>
                            <div className={`InfoText ${isSelfReply && styles.InfoTextSelf}`}>
                                {!isSelfReply && (
                                    <label className="Caption1 NoteName">
                                        {thread.create_by.first_name} {thread.create_by.last_name}
                                    </label>
                                )}
                                <label className="Caption2 NoteDate">
                                    {formatTimePast(thread.time_created)}
                                </label>
                            </div>
                            {/* <div className="ReplyContent NoteDescription CursorDefault"> */}
                            <div className={styles.ReplyTextBox}>{renderMentionDisplay(thread.reply)}</div>
                        </div>
                    </div>
                </div>,
            );
        }
        return result;
    };

    return (
        <>
            <div className="Header">
                <ArrowLeftButton
                    color="#B2B2B2"
                    size={24}
                    onClick={() => {
                        setIsThreadMode(false);

                        if (beforeHistoryNote?.current?.id) {
                            dispatch(setSpaceSelectedNote(beforeHistoryNote?.current?.id));
                        } else {
                            dispatch(resetSpaceSelectedNote());
                        }

                        if (beforeHistoryNote?.current) beforeHistoryNote.current = {};
                    }}
                />
                <span className='Title3' style={{marginRight:'auto'}}>Thread</span>
            </div>

            <div className="ReplyListContainer" ref={replyScrollRef}>
                {renderThreadReply(note.thread.data)}
            </div>
            <div className="NoteReplyContainer">
                <div className="NoteReplyInputBox">
                    <NoteInput
                        text={reply}
                        onChangeText={setReply}
                        onAddUser={setMentionList}
                        addedUser={mentionList}
                    />
                </div>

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
        </>
    );
}

export default NoteThread;
