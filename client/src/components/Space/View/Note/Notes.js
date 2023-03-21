import React from 'react';
import '../../Style/Spaces.css';
import CrossButton from '../../../Common/Button/Cross';
import PlusIcon from '../../../Common/Icon/PlusSlim';
import AddNote from './AddNote';
import { useDispatch, useSelector } from 'react-redux';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { getLocalTime } from '../../../../utils/getLocalTime';

const Notes = props => {
    const { setIsNote, tempNoteData, setTempNoteData } = props;
    const [isAddMode, setIsAddMode] = React.useState(false);
    const notes = useSelector(state => state.space.notes);
    const thumbnailRef = React.useRef();

    const renderList = () => {
        let result = [];
        for (let note of notes) {
            const { fullDate } = getLocalTime(note.timeCreated);
            result.push(
                <div className="Note">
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
                            <label className="Caption2 Date">{fullDate}</label>
                        </div>
                    </div>
                    <div className="Thumbnail">
                        <img src={note.url}></img>
                    </div>
                    <label readonly className="Description InputText">
                        {note.description}
                    </label>
                </div>,
            );
        }
        return result;
    };

    const handleAddNote = () => {
        setIsAddMode(!isAddMode);
        setIsNote(true);
    };

    return (
        <div className="Notes">
            {isAddMode && tempNoteData ? (
                <AddNote
                    tempNoteData={tempNoteData}
                    setTempNoteData={setTempNoteData}
                    setIsNote={setIsNote}
                    setIsAddMode={setIsAddMode}
                />
            ) : (
                <>
                    <div className="Header">
                        <button className="AddButton ButtonText3" onClick={handleAddNote}>
                            <PlusIcon size={24} color="#3E7BFA" />
                            <label>Add note</label>
                        </button>
                        <CrossButton onClick={null} size={24} color="#B2B2B2" />
                    </div>
                    <div className="NoteContainer">{renderList()}</div>
                </>
            )}
        </div>
    );
};
export default Notes;
