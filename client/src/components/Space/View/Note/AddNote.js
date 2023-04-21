import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { useDispatch, useSelector } from 'react-redux';
import { notifyNote } from '../../socket';
import * as types from '../../type';
import { fetchToken, checkTokenExpire } from '../../../../utils/auth';
import axios from 'axios';
import { removeSpaceTempNote } from '../../../../actions';
import TriggerMention from './TriggerMention';

const AddNote = props => {
    const { users, setisNoteCapture, setIsAddMode, setEditingNote, editingNote, setNotificationStatus } =
        props;
    const [description, setDescription] = React.useState('');
    const [title, setTitle] = React.useState('');
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);
    const [isImgError, setIsImgError] = React.useState(false);
    const [mentionList, setMentionList] = React.useState([]);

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
        setisNoteCapture(false);
        // setNote(null);
    };

    const handleSave = async () => {
        let tmpData = description;
        const li = mentionList.reduce((acc, cur) => {
            const x = acc.find(item => item.key === cur.key);
            if (!x) {
                return acc.concat([cur]);
            } else {
                return acc;
            }
        }, []);
        for (let mention of li) {
            let regexAll = new RegExp(mention.value, "g");
            tmpData = tmpData.replaceAll(regexAll, `\\${mention.value}\\@`);
        }
        let userList = mentionList.map(el => el.key);
        await axios.post('/api/note_mention', {space_id: space.info.id, users: userList}, await checkTokenExpire(),);
        notifyNote({
            note_id: space.info.id,
            company_id: space.info.companyId,
            creator_id: currentUser.data.id,
            privacy_level: space.info.privacyLevel,
            space_content_id: editingNote.space_content_id,
            title: title,
            resource_id: editingNote.tempData.note.contentId,
            description: tmpData,
        });
        setIsAddMode(false);
        setisNoteCapture(false);
        // setNote(null);
        setEditingNote(null);
        dispatch(removeSpaceTempNote({ contentId: editingNote.id }));
        setNotificationStatus({ open: true, success: true, text: 'Saved!' });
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
            <TriggerMention
            users={users}
                value={description} 
                setValue={setDescription}
                placeholder={"Add note..."}
                limit={500}
                classList={{root: 'CustomInputContainer', input: 'NoteMentioninput', display: 'NoteInputDisplay'}}
                isAutoSize={false}
                nameList={mentionList}
                setNameList={setMentionList}
                mentions={[]}
            />
            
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
