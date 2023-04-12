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
import { getLocalTime } from '../../../../utils/getLocalTime';
import MessageBox from '../../../Common/Modal/MessageBox';
import { updateSpaceTempSelectNote, removeSpaceTempSelectNote } from '../../../../actions';

const Notes = props => {
    const {
        setIsNote,
        setIsNotes,
        isControl,
        setNotificationStatus
    } = props;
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

    React.useEffect(() => {
        setContent(contents.find(element => element.isActivated));
    }, [contents && contents.find(element => element.isActivated)]);

    React.useEffect(() => {
        setEditingNote(contents.find(element => element.tempData?.note));
    }, [content && contents.find(element => element.tempData?.note)]);

        
    const handleNoteDeleteClick = (note) => {
        setNoteDeleteStatus({open : true, note : note});
    };

    const handleNoteDeleteModalClose = () => {
        setNoteDeleteStatus({open : false, note : null});
    }
    
    const handleDeleteNote = () => {
        // delete logic
        console.log(noteDeleteStatus.note)
        console.log('delete')
        setNoteDeleteStatus({...noteDeleteStatus, open : false});
    }


    const handleCloseNotes = () => {
        dispatch(removeSpaceTempSelectNote({content_id: content.id}));
        setIsNotes(false);
    };

    const handleThreadOpen = note => {
        setIsThreadMode(true);
        dispatch(updateSpaceTempSelectNote({content_id: content.id, thread_note: note}));
    };

    const handleThumbnailClick = (note) => {
        const tmp = content.tempData?.selectedObject?.selectedNote;
        const data = tmp?.id === note.id ? null : note;
        dispatch(updateSpaceTempSelectNote({content_id: content.id, selected_note: data}));
    }

    const renderMoreOption = (note, isThread) => {
        const isEditPossible = currentUser.id === note.openBy.id || currentUser.is_system_admin || currentUser.is_company_admin;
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
                result.push(
                    {
                        title: <div className="NoteOptionSeparation" />,
                        onClick: null,
                    }
                )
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
                    <label
                        readOnly
                        className="NoteDescription InputText"
                        onClick={() => handleThreadOpen(note)}
                    >
                        {note.description}
                    </label>
                </div>
            );
        });
        return result;
    };

    const handleAddNote = () => {
        if (contents.length > 0) {
            setIsAddMode(true);
            setIsNote(true);
        } else {
            setNotificationStatus({
                success: false,
                open: true,
                text: 'You need at least one content to create note',
            });
        }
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
                            dispatch(
                                updateSpaceTempSelectNote({
                                    content_id: content.id,
                                    thread_note: null,
                                }),
                            );
                        }}
                    />
                </div>
                <div key={note.id} className="Note">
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
                        {((currentUser.id === note.openBy.id ||
                            currentUser.is_system_admin ||
                            currentUser.is_company_admin) && (
                                <MoreOptionDropDown
                                    onMoreOptionClick={() => {}}
                                    childNodes={renderMoreOption(note, false)}
                                    margin={'8px 0px 0px 0px'}
                                />
                            ))}
                    </div>
                    <label readOnly className="NoteDescription InputText CursorDefault">
                        {note.description}
                    </label>
                </div>
                {/* <div className="NoteReplyInput"></div> */}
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
                                setIsNote={setIsNote}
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
