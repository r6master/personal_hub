import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { useDispatch, useSelector } from 'react-redux';
import { notifyNote } from '../../socket';
import * as types from '../../type';
import { fetchToken } from '../../../../utils/auth';
import axios from 'axios';
import { removeSpaceTempNote } from '../../../../actions';

const AddNote = props => {
    const { setIsNote, setIsAddMode, setEditingNote, editingNote, setNotificationStatus, setNote } =
        props;
    const [description, setDescription] = React.useState('');
    const [title, setTitle] = React.useState('');
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);
    const [isImgError, setIsImgError] = React.useState(false);

    React.useEffect(() => {
        let title = '';
        if (editingNote.info.type === types.AR_CAM_TOOL) {
            title = `${editingNote.openBy.name}'s Cam`;
        } else if (editingNote.info.type === types.SCREEN_SHARE_TOOL) {
            title = `${editingNote.openBy.name}'s Screen`;
        } else {
            title = editingNote.info.title;
        }
        setTitle(title);
    }, [editingNote]);

    const handleCancel = async () => {
        await axios.delete('/api/resource', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: editingNote.tempData.note.contentId },
        });
        setIsAddMode(false);
        setEditingNote(null);
        dispatch(removeSpaceTempNote({ contentId: editingNote.id }));
        setIsNote(false);
        setNote(null);
    };

    const handleSave = () => {
        notifyNote({
            note_id: space.info.id,
            company_id: space.info.companyId,
            creator_id: currentUser.data.id,
            privacy_level: space.info.privacyLevel,
            space_content_id: editingNote.id,
            title: title,
            resource_id: editingNote.tempData.note.contentId,
            description: description,
        });
        setIsAddMode(false);
        setIsNote(false);
        setNote(null);
        setEditingNote(null);
        dispatch(removeSpaceTempNote({ contentId: editingNote.id }));
        setNotificationStatus({ open: true, success: true, text: 'Saved!' });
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
                <ContentIcon type={editingNote.info.type} size={24} />
                <label className="Caption1">{title}</label>
            </div>
            <div
                className="Thumbnail"
                style={{
                    display:
                        editingNote &&
                        editingNote.tempData &&
                        editingNote.tempData.note &&
                        !editingNote.tempData.note.url &&
                        'none',
                    background:
                        isImgError === true || !editingNote?.tempData?.note?.url ? '#F2F2F2' : '',
                }}
            >
                <img
                    src={
                        editingNote &&
                        editingNote.tempData &&
                        editingNote.tempData.note &&
                        editingNote.tempData.note.url
                    }
                    onError={e => {
                        e.onError = null;
                        setIsImgError(true);
                        e.target.style = 'display: none';
                    }}
                ></img>
            </div>
            <textarea
                className="Description InputText"
                value={description}
                onChange={handleChangeDescription}
                placeholder="Add note..."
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
