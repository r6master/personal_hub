import React from 'react';
import '../../Style/Spaces.css';
import CrossButton from '../../../Common/Button/Cross';
import PlusIcon from '../../../Common/Icon/PlusSlim';
import AddNote from './AddNote';
import { useSelector } from 'react-redux';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { getLocalTime } from '../../../../utils/getLocalTime';

const Notes = props => {
    const { setIsNote, noteID, setNote, setIsNotes, isControl, setNotificationStatus } = props;
    const [isAddMode, setIsAddMode] = React.useState(false);
    const [content, setContent] = React.useState(null);
    const [editingNote, setEditingNote] = React.useState(null);
    const notes = useSelector(state => state.space.notes);
    const contents = useSelector(state => state.space.contents);
    const [isImgError, setIsImgError] = React.useState(false);

    React.useEffect(() => {
        setContent(contents.find(element => element.isActivated));
    }, [contents && contents.find(element => element.isActivated)]);

    React.useEffect(() => {
        setEditingNote(contents.find(element => element.tempData?.note));
    }, [content && contents.find(element => element.tempData?.note)]);

    const handleCloseNotes = () => {
        setNote(null);
        setIsNotes(false);
    };

    const renderList = () => {
        let result = [];
        result = notes.map(note => {
            const { fullDateTime } = getLocalTime(note.timeCreated);
            return (
                <div key={note.id} className={`Note ${note.id === noteID ? 'ActiveNote' : ''}`}>
                    <div className="Title">
                        <ContentIcon type={note.type} size={24} />
                        <label
                            className={`Caption1 ${note.id === noteID ? 'ActiveNoteColor' : ''}`}
                        >
                            {note.title}
                        </label>
                    </div>
                    <div className="Info">
                        <div>
                            <UserAvatar
                                user={{
                                    first_name: note.openBy.name.split(' ')[0],
                                    last_name: note.openBy.name.split(' ')[1],
                                    profile_url: note.openBy.profileUrl,
                                }}
                                size={28}
                            />
                        </div>
                        <div className="InfoText">
                            <label
                                className={`Caption1  ${
                                    note.id === noteID ? 'ActiveNoteColor' : 'NoteName'
                                }`}
                            >
                                {note.openBy.name}
                            </label>
                            <label
                                className={`Caption2  ${
                                    note.id === noteID ? 'ActiveNoteColor' : 'NoteDate'
                                }`}
                            >
                                {fullDateTime}
                            </label>
                        </div>
                    </div>
                    <div
                        className="Thumbnail"
                        onClick={() => {
                            setNote(note);
                        }}
                        style={{ background: isImgError === true || !note.url ? '#F2F2F2' : '' }}
                    >
                        <img
                            src={note.url}
                            onError={e => {
                                e.onError = null;
                                setIsImgError(true);
                                e.target.style = 'display: none';
                            }}
                        ></img>
                    </div>
                    <label
                        readOnly
                        className={`NoteDescription InputText ${
                            note.id === noteID ? 'ActiveNoteColor' : ''
                        }`}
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

    return (
        <div className="Notes">
            {
                <>
                    {isAddMode &&
                    editingNote?.tempData &&
                    editingNote?.tempData.note &&
                    editingNote?.tempData.note.url ? (
                        <AddNote
                            setIsNote={setIsNote}
                            setNote={setNote}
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
                                <CrossButton onClick={handleCloseNotes} size={24} color="#B2B2B2" />
                            </div>
                            <div className="NoteContainer">
                                {notes.length !== 0 ? renderList() : null}
                            </div>
                        </>
                    )}
                </>
            }
        </div>
    );
};
export default Notes;
