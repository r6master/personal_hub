import React from 'react';
import styles from '../../Style/Space.module.css';

import Edit2 from '../../../Common/Icon/Edit2';
import { useDispatch, useSelector } from 'react-redux';
import { resetSpaceTempNote, setSpaceCapturedContent } from '../../../../actions';
// import ReactMentionStyle from '../../Style/ReactMentionStyle';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { Menu } from '@mui/material';
import AudioRecorder from './AudioRecorder';
import Transcript from '../../../Common/Icon/Transcript';
import NoteAudioControl from './NoteAudioControl';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';
import * as types from '../../type';
import { notifyEditNote, notifyNoteV2 } from '../../socket';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import NoteInput from './NoteInput';
import FilledCrossCircle from '../../../Common/Icon/FilledCrossCircle';
import { urlToBlob } from '../../../../utils/urlToBlob';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const AddNoteBox = ({
    setIsNoteCapture,
    setIsEditMode,
    isEditMode,
    beforeHistoryNote,
    resetBeforeHistoryNote,
}) => {
    const dispatch = useDispatch();
    // const space = useSelector(state => state.space);
    const spaceInfo = useSelector(state => state.space.info);
    const spaceContents = useSelector(state => state.space.contents);
    const transcriptLanguage = useSelector(state => state.current_user.data.transcript_lang);
    const spaceNotes = useSelector(state => state.space.notes);
    const activeContentId = useSelector(state => state.space.active_content);

    const [text, setText] = React.useState('');
    // const [userList, setUserList] = React.useState([]);
    const [selectedUser, setSelectedUser] = React.useState([]);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [audioBlob, setAudioBlob] = React.useState(null);
    const [audioUrl, setAudioUrl] = React.useState(null);
    const [title, setTitle] = React.useState('');
    const [disablePostButton, setDisablePostButton] = React.useState(true);
    const [tempThumbnail, setTempThumbnail] = React.useState(null);
    const openMenu = Boolean(anchorEl);

    const originalEditedNoteImage = React.useRef(null);

    React.useEffect(() => {
        if (text.length === 0) {
            setDisablePostButton(true);
        } else {
            setDisablePostButton(false);
        }
    }, [text]);

    React.useEffect(() => {
        const handleOriginalImage = async () => {
            setTempThumbnail(spaceNotes.selected_note.url);
            const blob = await urlToBlob(spaceNotes.selected_note.url);
            originalEditedNoteImage.current = blob;
        };
        const handleOriginalAudio = async () => {
            setAudioUrl(spaceNotes.selected_note.audio_url);
            const blob = await urlToBlob(spaceNotes.selected_note.audio_url);
            setAudioBlob(blob);
        };

        if (isEditMode) {
            handleEditText(spaceNotes.selected_note.description);

            if (spaceNotes.selected_note.url) {
                handleOriginalImage();
            }

            if (spaceNotes.selected_note.audio_url) {
                handleOriginalAudio();
            }
        }
    }, [isEditMode, beforeHistoryNote]);

    React.useEffect(() => {
        if (spaceNotes?.temp_data?.file) {
            originalEditedNoteImage.current = null;
            const url = window.URL.createObjectURL(spaceNotes.temp_data.file);
            setTempThumbnail(url);
        }
    }, [spaceNotes?.temp_data]);

    React.useEffect(() => {
        let title = '';
        if (!spaceNotes?.temp_data?.info) return;
        if (spaceNotes?.temp_data?.info.type === types.AR_CAM_TOOL) {
            title = `${spaceNotes?.temp_data.open_by.first_name} ${spaceNotes?.temp_data?.open_by.last_name}'s Cam`;
        } else if (spaceNotes?.temp_data?.info.type === types.SCREEN_SHARE_TOOL) {
            title = `${spaceNotes?.temp_data?.open_by.first_name} ${spaceNotes?.temp_data?.open_by.last_name}'s Screen`;
        } else {
            title = spaceNotes?.temp_data?.info.title;
        }
        setTitle(title);
    }, [spaceNotes?.temp_data]);

    const resetNoteStates = () => {
        setAudioBlob(null);
        setAudioUrl(null);
        setTempThumbnail(null);
        setTitle('');
        setSelectedUser([]);
        setText('');
    };

    const handleEditText = text => {
        let editedText = text;
        const reg = new RegExp(/\\\@.*?\\\@/, 'g');
        const mentionedUsers = text.match(reg);

        if (mentionedUsers && mentionedUsers.length !== 0) {
            mentionedUsers.forEach(user => {
                const name = user.substring(2, user.length - 2);
                let str = `\\@${name}\\@`;
                editedText = editedText.replaceAll(str, `@[${name}]`);
            });
        }
        setText(editedText);
    };

    const handleEditCancel = () => {
        resetNoteStates();
        setIsEditMode(false);
    };

    const handleAudioBlob = blob => {
        setAudioBlob(blob);
    };

    const handleClickMenuButton = event => {
        setAnchorEl(event.currentTarget);
    };
    const handleMenuClose = event => {
        setAnchorEl(null);
    };

    const handleDeleteRecord = () => {
        //음성 녹음 파일 제거
        handleAudioBlob(null);
        setAudioUrl(null);
    };

    const handleImgLoad = () => {
        setIsNoteCapture(false);
        setAnchorEl(null);
    };

    const handleTranscript = async () => {
        // 폼데이터 구성
        let formData = new FormData();

        formData.append('audio_file', audioBlob);
        formData.append('language', transcriptLanguage);

        const request = await axios.post('/api/transcript', formData, await checkTokenExpire());
        const { is_success, result, message } = request.data;

        if (is_success) {
            setText(result.text);
            //메모 텍스트 상태 저장로직
        } else {
            //오류 팝업 출력
            console.error(message);
        }
    };

    const handleNoteCapture = contentId => {
        dispatch(setSpaceCapturedContent(contentId));
        setIsNoteCapture(true);
    };

    const handleEdit = async formData => {
        const request = await axios.put('/api/note', formData, await checkTokenExpire());

        const { is_success, message, data } = request.data;

        if (is_success) {
            // Edit 성공했을때 처리
            notifyEditNote({ note_item_id: data.note_item_id });
            setIsNoteCapture(false);
            dispatch(resetSpaceTempNote());
            resetNoteStates();
            resetBeforeHistoryNote();
            setIsEditMode(false);
        } else {
            // Edit 실패했을때 처리

            console.error(message);
        }
    };

    const handlePost = async formData => {
        const response = await axios.post('/api/note', formData, await checkTokenExpire());

        const { is_success, message, data } = response.data;

        if (is_success) {
            setDisablePostButton(false);
            setIsNoteCapture(false);
            dispatch(resetSpaceTempNote());
            notifyNoteV2({ note_item_id: data.note_item_id });
            resetNoteStates();
            // setNotificationStatus({ open: true, success: true, text: 'Saved!' });
        } else {
            setDisablePostButton(false);
            console.error(message);
        }
    };

    const handleSave = async () => {
        setDisablePostButton(true);
        let formData = new FormData();
        let tmpTitle = title
        let tmpData = text;
   
        
        if (selectedUser.length !== 0) {
            const li = selectedUser.reduce((acc, cur) => {
                const x = acc.find(item => item.id === cur.id);
                if (!x) {
                    return acc.concat([cur]);
                } else {
                    return acc;
                }
            }, []);
            for (let mention of li) {
                // const mentionedNameRegex = /@\[([^\]]*)\]/
                // let regexAll = new RegExp(mention.name, "g");
                tmpData = tmpData.replaceAll(`@[${mention.name}]`, `\\@${mention.name}\\@`);
            }
            let userIdList = li.map(el => el.id);
            if (userIdList) {
                // setIsSave(false);
                await axios.post(
                    '/api/note_mention',
                    { space_id: spaceInfo.id, users: userIdList },
                    await checkTokenExpire(),
                );
            }
        }

        if (isEditMode && selectedUser.length === 0) {
            // 편집할때 기존의 mention됐던 유저 이름 처리
            const mentionedUsers = tmpData.match(/\@\[([^\]]+)\]/g);
            if (mentionedUsers) {
                mentionedUsers.forEach(userName => {
                    let tmp = userName.substring(2, userName.length - 1);
                    tmpData = tmpData.replaceAll(`@[${tmp}]`, `\\@${tmp}\\@`);
                });
            }
        }

        if (audioBlob) {
            formData.append('audio_file', audioBlob);
            formData.append('audio_size', audioBlob.size);
        }

        //auto create title
        const date = new Date();
        const captureTitle = `note-${tmpTitle}-${formatTimeYYMMDDHHmmss(date)}`;

        if(!tmpTitle){
            tmpTitle = `note-${formatTimeYYMMDDHHmmss(date)}`;
        }

        formData.append('note_id', spaceInfo.id);
        formData.append('privacy_level', spaceInfo.privacy_level);
        formData.append('space_content_id', activeContentId);
        // formData.append('space_content_id', spaceNotes.temp_data.info.id)
        formData.append('title', tmpTitle);
        formData.append('capture_title', captureTitle);
        formData.append('description', tmpData);
        if (isEditMode) {
            formData.append('note_item_id', spaceNotes.selected_note.id);
        }

        const noteImgFile = originalEditedNoteImage.current
            ? originalEditedNoteImage.current
            : spaceNotes.temp_data?.file;
        if (noteImgFile) {
            formData.append('file', noteImgFile);
            formData.append('size', noteImgFile.size);
            await convertResizeThumbnail(noteImgFile, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
                async thumbnailData => {
                    formData.append('thumbnail_file', thumbnailData.file);
                },
            );
        }

        if (isEditMode) {
            handleEdit(formData);
        } else {
            handlePost(formData);
        }
    };

    return (
        <>
            <div className={styles.NoteFooter}>
                <button className={styles.NoteOptionButton} onClick={handleClickMenuButton}>
                    +
                </button>
                <div className={styles.FooterMain}>
                    <NoteInput
                        text={text}
                        onChangeText={setText}
                        onAddUser={setSelectedUser}
                        addedUser={selectedUser}
                    />
                    <div className="ContentArea">
                        {(spaceNotes?.temp_data?.space_content_id || isEditMode) &&
                            tempThumbnail && (
                                <div className={styles.NoteImgContainer}>
                                    <img
                                        className={styles.NoteImg}
                                        src={tempThumbnail}
                                        onLoad={handleImgLoad}
                                        // src={spaceNotes?.temp_data.info?.url}
                                        alt="note"
                                    />
                                    <div
                                        className={styles.NoteImgCancelBtn}
                                        onClick={() => {
                                            dispatch(resetSpaceTempNote());
                                            setIsNoteCapture(false);
                                            originalEditedNoteImage.current = null;
                                            setTempThumbnail(null);
                                        }}
                                    >
                                        <FilledCrossCircle />
                                    </div>
                                </div>
                            )}
                        {audioUrl ? (
                            <NoteAudioControl
                                audioUrl={audioUrl}
                                audioBlob={audioBlob}
                                onDelete={handleDeleteRecord}
                            />
                        ) : null}
                    </div>
                </div>
                <button
                    className={styles.NoteSaveBtn}
                    onClick={handleSave}
                    disabled={disablePostButton}
                >
                    {!isEditMode && <Edit2 />}
                </button>
            </div>
            {isEditMode && (
                <div className={styles.EditButtons}>
                    <button className={styles.CancelEditButton} onClick={handleEditCancel}>
                        Cancel
                    </button>
                    <button className="colorOutlinedButton" onClick={handleSave}>
                        Done
                    </button>
                </div>
            )}
            <Menu
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                anchorEl={anchorEl}
                open={openMenu}
                onClose={handleMenuClose}
            >
                <div className={styles.NoteMenu}>
                    <div className="NoteMenuContentList">
                        {spaceContents.map(content => {
                            return (
                                <div
                                    key={content.info.id}
                                    className={`${styles.NoteMenuItem}`}
                                    onClick={() => handleNoteCapture(content.info.id)}
                                >
                                    <div className={styles.NoteMenuIcon}>
                                        <ContentIcon type={content?.info.type} size={24} />
                                    </div>
                                    <div className="TextEllipsis">{types.CONTENT_TITLE(content)}</div>
                                </div>
                            );
                        })}
                    </div>
                    <hr />
                    <div className={styles.NoteMenuAction}>
                        <AudioRecorder
                            setAudioUrl={setAudioUrl}
                            handleAudioBlob={handleAudioBlob}
                        ></AudioRecorder>
                        <div
                            onClick={handleTranscript}
                            className={`${styles.NoteMenuItem} ${
                                audioUrl ? styles.TranscriptEnabled : styles.TranscriptDisabled
                            }`}
                        >
                            <div className={styles.NoteMenuIcon}>
                                <Transcript size={20} />
                            </div>
                            <span>Transcript</span>
                        </div>
                    </div>
                </div>
            </Menu>
        </>
    );
};

export default AddNoteBox;
