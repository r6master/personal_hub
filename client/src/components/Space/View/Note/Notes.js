import React from 'react';
import Highlighter from 'react-highlight-words';
import '../../Style/Spaces.css';
import styles from '../../Style/Space.module.css';
import CrossButton from '../../../Common/Button/Cross';
import { useSelector, useDispatch } from 'react-redux';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import CheckCircle from '../../../Common/Icon/CheckCircle';
import Edit from '../../../Common/Icon/Edit2';
import Thread from '../../../Common/Icon/Thread';
import Trash from '../../../Common/Icon/Trash2';
import Reply from '../../../Common/Icon/Reply';
// import TranslateIcon from '@mui/icons-material/Translate';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import MoreOptionDropDown from '../../../Common/ETC/MoreOptionDropDown';
import { getLocalTime } from '../../../../utils/getLocalTime';
import MessageBox from '../../../Common/Modal/MessageBox';
import {
    updateSpaceNoteRead,
    updateSpaceNoteThreadRead,
    setSpaceSelectedNote,
    resetSpaceSelectedNote,
    updateUserTranscriptLanguage,
} from '../../../../actions';
import { notifyDeleteNote } from '../../socket';
import { checkTokenExpire } from '../../../../utils/auth';
import axios from 'axios';
import useDisplay from '../../../../utils/CustomHooks/useDisplay';
import AddNoteBox from './AddNoteBox';
import NoteThread from './NoteThread';
import { formatLanguageCode, languageCodeToLanguage } from '../../../../utils/formatLanguage';
import { postTranslate } from '../../../../utils/postTranslate';
import SelectBaseFrame from '../../../Common/SelectBox/BaseFrameV2';
import { languageList } from '../../../../constants/dropDownMenuItem';
import MenuHorizontal from '../../../Common/Icon/MenuHorizontal';

import TranslationMenu from '../../../Common/ETC/TranslationMenu';

const Notes = props => {
    const {
        setIsNoteCapture,
        setIsNotes,
        // setNotificationStatus,
        setNoteImg,
        noteImg,
    } = props;
    const dispatch = useDispatch();
    const { display } = useDisplay();
    const beforeHistoryNote = React.useRef({});

    // const notes = useSelector(state => state.space.notes);
    const space = useSelector(state => state.space);

    const currentUser = useSelector(state => state.current_user.data);
    const currentUserLang = useSelector(state => state.current_user.data.transcript_lang);
    const [isEditMode, setIsEditMode] = React.useState(false);
    const [isImgError, setIsImgError] = React.useState(false);
    const [isThreadMode, setIsThreadMode] = React.useState(false);
    const [enableTranslation, setEnableTranslation] = React.useState(false);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [translatedNotes, setTranslatedNotes] = React.useState({});
    const [noteOptionStatus, setNoteOptionStatus] = React.useState({
        deleteModalOpen: false,
        note: null,
    });


    const replyScrollRef = React.useRef(null);



    React.useEffect(() => {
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
        };
        handleNoteUpdate();
        if (isThreadMode) {
            handleNoteReplyRead(space.notes.selected_note);
            if (replyScrollRef.current) {
                replyScrollRef.current.scrollTop = replyScrollRef.current.scrollHeight;
            }
        }
    }, [space.notes?.data]);

    React.useEffect(()=>{
        if(!enableTranslation){
            setTranslatedNotes({});
        }
    },[enableTranslation])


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
        if (note.url === noteImg) {
            setNoteImg(null);
        } else {
            setNoteImg(note.url);
        }
    };

    const handleTranslate = async ({ noteText, noteId, sourceLang, targetLang }) => {
        let sourceLanguageCode;
        let targetLanguageCode;

        // 입력된 sourceLang, targetLang값이 없으면 기존 값 사용
        sourceLanguageCode = sourceLang ? sourceLang : translatedNotes[noteId]?.sourceLanguage;
        targetLanguageCode = targetLang ? targetLang : currentUserLang;

        const result = await postTranslate(noteText, sourceLanguageCode, targetLanguageCode);
        if (result) {
            setTranslatedNotes({
                ...translatedNotes,
                [noteId]: {
                    sourceText: noteText,
                    translatedText: result.text,
                    sourceLanguage: result.language_from,
                    targetLanguage: targetLanguageCode,
                },
            });
        }
    };

    const findLanguageName = languageCode => {
        const langCode = formatLanguageCode(languageCode);
        let result = languageList.find(language => language.languageCode === langCode);
        if (!result) result = currentUserLang;
        return result;
    };

    const handleSelectSourceLanguage = noteId => language => {
        setTranslatedNotes({
            ...translatedNotes,
            [noteId]: {
                ...translatedNotes[noteId],
                sourceLanguage: language.languageCode,
            },
        });

        handleTranslate({
            noteText: translatedNotes[noteId].sourceText,
            noteId,
            sourceLang: language.languageCode,
        });
    };

    const handleSelectTargetLanguage = noteId => language => {
        setTranslatedNotes({
            ...translatedNotes,
            [noteId]: {
                ...translatedNotes[noteId],
                targetLanguage: language.languageCode,
            },
        });
        handleTranslate({
            noteText: translatedNotes[noteId].sourceText,
            noteId,
            targetLang: language.languageCode,
        });
    };

    const handleToggleTranslation = e => {
        setEnableTranslation(e.target.checked);
    };

    const renderMoreOption = (note, isThread) => {
        let isEditPossible = currentUser.id === note.create_by.id;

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

    const handleMenuOpen = event => {
        setAnchorEl(event.currentTarget);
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
            return (
                <div key={note.id} className="Note">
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

                    <div className={styles.NoteItemContainer}>
                        <div className="InfoText">
                            <label className="Label_L3 NoteName">{`${note.create_by.first_name} ${note.create_by.last_name}`}</label>
                            <label className="Label_L4 NoteDate">
                                {getLocalTime(note.time_created).daysAgo}
                            </label>
                        </div>
                        {(note.thumbnail_url || note.url) && (
                            <div className="Title">
                                <ContentIcon type={note.type} size={24} />
                                <label className="Caption1 TextEllipsis">{note.title}</label>
                            </div>
                        )}

                        {!note.thumbnail_url || !note.url ? null : (
                            <div
                                className={
                                    'Thumbnail ' +
                                    (isImgError === true || !note.url ? 'ThumbnailNone ' : '')
                                }
                                onClick={() => handleThumbnailClick(note)}
                            >
                                <img
                                    src={note.thumbnail_url ? note.thumbnail_url : note.url}
                                    alt="note"
                                    onError={e => {
                                        e.onError = null;
                                        setIsImgError(true);
                                        e.target.style = 'display: none';
                                    }}
                                />
                                {/* {note.id === space.notes.selected_note?.id ? ( */}
                                {note.url === noteImg ? (
                                    <div className="SelectNote">
                                        <div className="CheckIcon">
                                            <CheckCircle />
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        )}
                        <div className="NoteDescriptionBox">
                           {enableTranslation && <div
                                onClick={() =>
                                    handleTranslate({ noteText: note.description, noteId: note.id })
                                }
                            >
                                <span className={`Caption1 ${styles.TranslateBtn}`}>{`Translate to ${languageCodeToLanguage(
                                    currentUserLang,
                                )}`}</span>
                            </div>}
                            <div className="NoteDescription">
                                {translatedNotes[note.id]?.translatedText && (
                                    <SelectBaseFrame
                                        item={languageList}
                                        value={findLanguageName(
                                            translatedNotes[note.id]?.sourceLanguage,
                                        )}
                                        onChange={handleSelectSourceLanguage(note.id)}
                                        isHideAll={true}
                                        size={'small'}
                                    />
                                )}
                                {renderMentionDisplay(note.description)}
                            </div>
                            {translatedNotes[note.id]?.translatedText && (
                                <div className={styles.TranslatedDescription}>
                                    <span className="Caption1">{`Translated`}</span>
                                    <div className={styles.NoteTextBox}>
                                        <SelectBaseFrame
                                            item={languageList}
                                            value={findLanguageName(
                                                translatedNotes[note.id]?.targetLanguage,
                                            )}
                                            onChange={handleSelectTargetLanguage(note.id)}
                                            isHideAll={true}
                                            size={'small'}
                                        />
                                        {renderMentionDisplay(
                                            translatedNotes[note.id].translatedText,
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        {note.audio_url ? (
                            <div className="AudioControl">
                                <audio src={note.audio_url} controls></audio>
                            </div>
                        ) : null}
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
                                        (note.thread.count_unread > 0
                                            ? 'UnreadCount'
                                            : 'DefaultCount')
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

    return (
        <>
            <div className="Notes" style={display === 'mobile' ? { width: '100%' } : null}>
                {!isEditMode && isThreadMode && space.notes.selected_note ? (
                    <>
                        <NoteThread
                            note={space.notes.selected_note}
                            renderMoreOption={renderMoreOption}
                            beforeHistoryNote={beforeHistoryNote.current}
                            setIsThreadMode={setIsThreadMode}
                        />
                    </>
                ) : (
                    <>
                        {
                            <>
                                <div className="Header">
                                    <span className="Title3">Note</span>
                                    <div className={styles.NotesOption} onClick={handleMenuOpen}>
                                        <MenuHorizontal />
                                    </div>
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
                                    setIsEditMode={setIsEditMode}
                                    isEditMode={isEditMode}
                                    beforeHistoryNote={beforeHistoryNote.current}
                                    resetBeforeHistoryNote={() => {
                                        beforeHistoryNote.current = null;
                                    }}
                                />
                            </>
                        }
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
            <TranslationMenu
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
                    enableTranslation={enableTranslation}
                    findLanguageName={findLanguageName}
                onToggleTranslation={handleToggleTranslation}
            />
        </>
    );
};
export default Notes;
