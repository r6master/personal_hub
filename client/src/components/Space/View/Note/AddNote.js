import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { useDispatch, useSelector } from 'react-redux';
import { addNote } from '../../socket';
import * as types from '../../type';
import { fetchToken } from '../../../../utils/auth';
import axios from 'axios';

const AddNote = props => {
    const { setIsNote, setIsAddMode, content, setNotificationStatus } = props;
    const [description, setDescription] = React.useState('');
    const [title, setTitle] = React.useState('');
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);
    const [isImgError, setIsImgError] = React.useState(false);

    React.useEffect(() => {
        let title = '';
        if (content.info.type === types.AR_CAM_TOOL) {
            title = `${content.openBy.name}'s Cam`;
        } else if (content.info.type === types.SCREEN_SHARE_TOOL) {
            title = `${content.openBy.name}'s Screen`;
        } else {
            title = content.info.title;
        }
        setTitle(title);
    }, [content]);

    const handleCancel = async () => {
        await axios.delete('/api/resource', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id: content.tempData.note.contentId },
        });
        setIsAddMode(false);
        setIsNote(false);
    };

    const handleSave = () => {
        addNote({
            note_id: space.info.id,
            company_id: space.info.companyId,
            creator_id: currentUser.data.id,
            privacy_level: space.info.privacyLevel,
            space_content_id: content.id,
            title: title,
            resource_id: content.tempData.note.contentId,
            description: description,
        });
        setIsAddMode(false);
        setIsNote(false);
        setNotificationStatus({ open: true, success: true, text: 'Save!' });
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
                <ContentIcon type={content.info.type} size={24} />
                <label className="Caption1">{title}</label>
            </div>
            <div
                className="Thumbnail"
                style={{
                    display:
                        content &&
                        content.tempData &&
                        content.tempData.note &&
                        !content.tempData.note.url &&
                        'none',
                    background:
                        isImgError === true || !content?.tempData?.note?.url ? '#F2F2F2' : '',
                }}
            >
                <img
                    src={content.tempData.note.url}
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
