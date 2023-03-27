import React from 'react';
import '../../Style/Spaces.css';
import CrossButton from '../../../Common/Button/Cross';
import PlusIcon from '../../../Common/Icon/PlusSlim';
import AddNote from './AddNote';
import { useDispatch, useSelector } from 'react-redux';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { getLocalTime } from '../../../../utils/getLocalTime';
import ArrowLeftButton from '../../../Common/Button/ArrowLeft';

const Notes = props => {
    const { setIsNote, note, setNote, setIsNotes, isControl, setNotificationStatus } = props;
    const [isAddMode, setIsAddMode] = React.useState(false);
    const [content, setContent] = React.useState(null);
    const notes = useSelector(state => state.space.notes);
    const contents = useSelector(state => state.space.contents);
    const [isImgError, setIsImgError] = React.useState(false);

    React.useEffect(() => {
        setContent(contents.find(element => element.isActivated));
    }, [contents && contents.find(element => element.isActivated)]);

    const handleCloseNotes = () => {
        setIsNotes(false);
    };

    const renderNote = () => {
        let result = [];
        const { fullDateTime } = getLocalTime(note.timeCreated);
        result.push(
            <div key={note.id}>
                <div className="Header">
                    <ArrowLeftButton color="#B2B2B2" size={24} onClick={() => setNote(null)} />
                </div>
                <div className="Note" style={{ borderBottom: 'none' }}>
                    <div className="Title">
                        <ContentIcon type={note.type} size={24} />
                        <label className="Caption1">{note.title}</label>
                    </div>
                    <div className="Info">
                        <UserAvatar
                            user={{
                                first_name: note.openBy.name.split(' ')[0],
                                last_name: note.openBy.name.split(' ')[1],
                                profile_url: note.openBy.profileUrl,
                            }}
                            size={28}
                        />
                        <div className="InfoText">
                            <label className="Caption1 Name">{note.openBy.name}</label>
                            <label className="Caption2 Date">{fullDateTime}</label>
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
                            className="NoteThumbnail"
                            src={note.url}
                            onError={e => {
                                e.onError = null;
                                setIsImgError(true);
                                e.target.style = 'display: none';
                            }}
                        ></img>
                    </div>
                    <label readOnly className="Description InputText">
                        {note.description}
                    </label>
                </div>
            </div>,
        );
        return result;
    };

    const renderList = () => {
        let result = [];
        for (let note of notes) {
            const { fullDateTime } = getLocalTime(note.timeCreated);
            result.push(
                <div className="Note" key={note.id}>
                    <div className="Title">
                        <ContentIcon type={note.type} size={24} />
                        <label className="Caption1">{note.title}</label>
                    </div>
                    <div className="Info">
                        <UserAvatar
                            user={{
                                first_name: note.openBy.name.split(' ')[0],
                                last_name: note.openBy.name.split(' ')[1],
                                profile_url: note.openBy.profileUrl,
                            }}
                            size={28}
                        />
                        <div className="InfoText">
                            <label className="Caption1 Name">{note.openBy.name}</label>
                            <label className="Caption2 Date">{fullDateTime}</label>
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
                    <label readOnly className="Description InputText">
                        {note.description}
                    </label>
                </div>,
            );
        }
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
            {note ? (
                <>{renderNote()}</>
            ) : (
                <>
                    {isAddMode &&
                    content?.tempData &&
                    content.tempData.note &&
                    content.tempData.note.url ? (
                        <AddNote
                            setIsNote={setIsNote}
                            setIsAddMode={setIsAddMode}
                            content={content}
                            setNotificationStatus={setNotificationStatus}
                        />
                    ) : (
                        <>
                            <div className="Header">
                                {isControl && (
                                    <button
                                        className="AddButton ButtonText3"
                                        onClick={handleAddNote}
                                    >
                                        <PlusIcon size={24} color="#3E7BFA" />
                                        <label>Add note</label>
                                    </button>
                                )}
                                <CrossButton onClick={handleCloseNotes} size={24} color="#B2B2B2" />
                            </div>
                            <div className="NoteContainer">{renderList()}</div>
                        </>
                    )}
                </>
            )}
        </div>
    );
};
export default Notes;
