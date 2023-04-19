import React from 'react';
import '../../Style/Spaces.css';
import CrossButton from '../../../Common/Button/Cross';
import PlusIcon from '../../../Common/Icon/PlusSlim';
import AddNote from './AddNote';
import { useSelector, useDispatch } from 'react-redux';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import CheckCircle from '../../../Common/Icon/CheckCircle';
import Edit from '../../../Common/Icon/Edit2';
import Thread from '../../../Common/Icon/Thread';
import Trash from '../../../Common/Icon/Trash2';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import MoreOptionDropDown from '../../../Common/ETC/MoreOptionDropDown';
import ArrowLeftButton from '../../../Common/Button/ArrowLeft';
import Send from '../../../Common/Icon/Send';
import { getLocalTime } from '../../../../utils/getLocalTime';
import MessageBox from '../../../Common/Modal/MessageBox';
import { updateSpaceTempSelectNote, removeSpaceTempSelectNote } from '../../../../actions';
import TriggerMention from './TriggerMention';

const Notes = props => {
    const { setisNoteCapture, setIsNotes, isControl, setNotificationStatus } = props;
    const dispatch = useDispatch();
    const [isAddMode, setIsAddMode] = React.useState(false);
    const [content, setContent] = React.useState(null);
    const [editingNote, setEditingNote] = React.useState(null);
    const notes = useSelector(state => state.space.notes);
    const contents = useSelector(state => state.space.contents);
    const [isImgError, setIsImgError] = React.useState(false);
    const currentUser = useSelector(state => state.current_user.data);
    const [isThreadMode, setIsThreadMode] = React.useState(false);
    const [noteDeleteStatus, setNoteDeleteStatus] = React.useState({open: false, note: null});
    const [reply, setReply] = React.useState('');

    React.useEffect(() => {
        setContent(contents.find(element => element.isActivated));
    }, [contents && contents.find(element => element.isActivated)]);

    React.useEffect(() => {
        setEditingNote(contents.find(element => element.tempData?.note));
    }, [content && contents.find(element => element.tempData?.note)]);

    const handleNoteDeleteClick = note => {
        setNoteDeleteStatus({ open: true, note: note });
    };

    const handleNoteDeleteModalClose = () => {
        setNoteDeleteStatus({ open: false, note: null });
    };

    const handleDeleteNote = () => {
        // delete logic
        console.log(noteDeleteStatus.note);
        console.log('delete');
        setNoteDeleteStatus({ ...noteDeleteStatus, open: false });
    };

    const handleCloseNotes = () => {
        dispatch(removeSpaceTempSelectNote({ content_id: content.id }));
        setIsNotes(false);
    };

    const handleThreadOpen = note => {
        setIsThreadMode(true);
        dispatch(updateSpaceTempSelectNote({ content_id: content.id, thread_note: note }));
    };

    const handleThumbnailClick = note => {
        const tmp = content.tempData?.selectedObject?.selectedNote;
        const data = tmp?.id === note.id ? null : note;
        dispatch(updateSpaceTempSelectNote({ content_id: content.id, selected_note: data }));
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
                    onClick: () => console.log('edit'),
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
    const renderDescription = (note) => {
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
                                if (k === l.length-1) continue;
                                tmpList.push(<span className="NameDisplay">@{tmp}</span>);
                            };
                            result.splice(j,1,...tmpList)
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

    const renderList = () => {
        let result = [];
        result = notes.map(note => {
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
                            <label className="Caption2 NoteDate">{fullDateTime}</label>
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
                        {note.id === content?.tempData?.selectedObject?.selectedNote?.id ? (
                            <div className="SelectNote">
                                <div className="CheckIcon">
                                    <CheckCircle />
                                </div>
                            </div>
                        ) : null}
                    </div>
                    {renderDescription(note)}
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

    // tmp data
    const users = [
        {
            id: 1,
            firstName: 'Admin',
            lastName: 'Zinnotech',
            email: 'admin@zinnotech.com',
            profileUrl:
                'https://dev-zinno-contents-bucket.storage.googleapis.com/image/1384ee40-0910-4f98-95c9-75e9dd278a2e/1384ee40-0910-4f98-95c9-75e9dd278a2e.png?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=dev-contents-viewer%40testemv-349822.iam.gserviceaccount.com%2F20230406%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20230406T062842Z&X-Goog-Expires=900&X-Goog-SignedHeaders=host&X-Goog-Signature=0aff51c86cb773808b87257eee90b4044aa0958d973e5de0baa4f67f8d8e796e23bbed9919e717898be7f6c2edb67de738125d98429d8cd09f11778324df81a80a90c4a6e7d44248c395d6680e111f8666b454e260f969622f89e238c832bce8218fc93211491134677d4f246e34baaa1c9d9a0188edc95191333d3f6d6aca37dbfc19a24f7227a39784f8965b8c34d8caeb335114426c49b2667ec33b203e1472487067093730d56b23a16715b502d2d5e9c46f513b545b54cc1b55c960e2fc0c7d976ba1b79cc8afec967f19a441c9f13b3ec3b21f6e1d1f6235e4ca1093f512c2ba1596cada878245adc40bb0debcd87f3ded34cc3c125afaa553ffaab5e1',
        },
        {
            id: 2,
            firstName: '윤',
            lastName: 'youngyoungyoungyoung',
            email: 'jiyoungy@zinnotech.com',
            profileUrl:
                'https://dev-zinno-contents-bucket.storage.googleapis.com/image/1443a0fd-d520-4b08-97be-7d8b863bfbe1/1443a0fd-d520-4b08-97be-7d8b863bfbe1.png?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=dev-contents-viewer%40testemv-349822.iam.gserviceaccount.com%2F20230406%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20230406T062842Z&X-Goog-Expires=900&X-Goog-SignedHeaders=host&X-Goog-Signature=3783245ee04b95ad8180ff11593eeadf6bb4c6296508395c4834af5ba84ac83abd01a872fc93f185631b3565ed81c9da1a83ccac3e3e31dcf1130d21cf610e9b38bcb99693a8d73afead932d0da16f24398b94e0536cc2d56e9049f9b1984b0db15730213a442833a5eb2597e7d4ffcdebb1aa9ed30e6cea7e27ef48d9e359a877f6c18a2a8157fd15fae7f27207cdd1ebc6384e949957b87a87d3b3c7f4897b5b279a749b40645aa2f9fd1d65766ccca38406acf5a88c5e46654a13c4e706321cfab86302ac3ef79cd9fa70401bf1aa97d682fefa047639ddb7c0f07d83fc718c244f12e054e33f28e2c47741dca1a2b8f763a30c8d45dab4d6d8e15d75fc67',
        },
    ];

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
                            dispatch(
                                updateSpaceTempSelectNote({
                                    content_id: content.id,
                                    thread_note: null,
                                }),
                            );
                        }}
                    />
                </div>
                <div key={note.id} className="Note ThreadContent">
                    <div className="Title">
                        <ContentIcon type={note.type} size={24} />
                        <label className="Caption1">{note.title}</label>
                    </div>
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
                    {renderDescription(note)}
                </div>
                <div className="NoteReplyContainer">
                    <div className="NoteReplyInputBox" id="replyBox">
                        <TriggerMention
                            users={users}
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
                        />
                        <Send size={24} color={reply.length > 0 ? '#3E7BFA' : '#B2B2B2'} />
                    </div>
                </div>
            </>
        );
    };

    return (
        <>
            <div className="Notes">
                {isThreadMode === true && content.tempData?.selectedObject?.threadNote ? (
                    <>{renderNoteThread(content.tempData.selectedObject.threadNote)}</>
                ) : (
                    <>
                        {isAddMode &&
                        editingNote?.tempData &&
                        editingNote?.tempData.note &&
                        editingNote?.tempData.note.url ? (
                            <AddNote
                                setisNoteCapture={setisNoteCapture}
                                setEditingNote={setEditingNote}
                                setIsAddMode={setIsAddMode}
                                editingNote={editingNote}
                                setNotificationStatus={setNotificationStatus}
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
                                    {notes.length !== 0 ? renderList() : null}
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>
            <MessageBox
                title="Delete"
                description="Would you like to delete note?"
                buttonText1={<span className="NoteDeleteBtnText">Delete</span>}
                isOpen={noteDeleteStatus.open}
                buttonCount={2}
                onCancel={handleNoteDeleteModalClose}
                onClick={() => handleDeleteNote(noteDeleteStatus.note)}
            />
        </>
    );
};
export default Notes;
