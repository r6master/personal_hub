import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import CrossCircleIcon from '../../../Common/Icon/CrossCircle';
import { useDispatch, useSelector } from 'react-redux';
import { updateSpaceNote } from '../../../../actions';
import { v4 as uuid_v4 } from 'uuid';

const AddNote = props => {
    const { tempNoteData, setTempNoteData, setIsNote, setIsAddMode } = props;
    const dispatch = useDispatch();
    const [isThumbnail, setIsThumbnail] = React.useState(false);
    const [description, setDescription] = React.useState('');
    const thumbnailRef = React.useRef();
    const currentUser = useSelector(state => state.current_user.data);

    React.useEffect(() => {
        if (!tempNoteData.blob) return;
        var reader = new FileReader();
        reader.onload = function (e) {
            thumbnailRef.current.src = reader.result;
            setIsThumbnail(true);
        };
        reader.readAsDataURL(tempNoteData.blob);
    }, [tempNoteData && tempNoteData.blob]);

    const handleCancel = () => {
        setIsAddMode(false);
        setIsNote(false);
        setTempNoteData(null);
    };

    const handleSave = () => {
        dispatch(
            updateSpaceNote({
                id: uuid_v4(),
                title: tempNoteData.content.info.title,
                description: description,
                timeCreated: new Date(),
                url: window.URL.createObjectURL(tempNoteData.blob),
                type: tempNoteData.content.info.type,
                openBy: {
                    id: currentUser.id,
                    name: currentUser.first_name + ' ' + currentUser.last_name,
                    profileUrl: currentUser.profile_url,
                },
            }),
        );
        setIsAddMode(false);
        setIsNote(false);
        setTempNoteData(null);
    };

    const handleChangeDescription = e => {
        const { value } = e.target;
        if (value.length > 500) {
            return;
        }

        setDescription(value);
    };

    return (
        <div className="AddNote">
            <div className="Header">
                <ContentIcon type={tempNoteData.content.info.type} size={24} />
                <label className="Caption1">{tempNoteData.content.info.title}</label>
            </div>
            <div className="Thumbnail" style={{ display: !isThumbnail && 'none' }}>
                <img ref={thumbnailRef}></img>
                <button onClick={() => setIsThumbnail(false)}>
                    <CrossCircleIcon size={24} color="#FFFFFF" />
                </button>
            </div>
            <textarea
                className="Description InputText"
                value={description}
                onChange={handleChangeDescription}
            ></textarea>
            <div className="Footer">
                <button className="ButtonText4 CancelButton" onClick={handleCancel}>
                    Cancel
                </button>
                <button className="ButtonText3 SaveButton" onClick={handleSave}>
                    Save
                </button>
            </div>
        </div>
    );
};
export default AddNote;
