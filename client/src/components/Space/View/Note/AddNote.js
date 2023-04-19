import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { useDispatch, useSelector } from 'react-redux';
import { notifyNote } from '../../socket';
import * as types from '../../type';
import { fetchToken } from '../../../../utils/auth';
import axios from 'axios';
import { removeSpaceTempNote } from '../../../../actions';
import TriggerMention from './TriggerMention';

const AddNote = props => {
    const { setisNoteCapture, setIsAddMode, setEditingNote, editingNote, setNotificationStatus } =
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

    const handleSave = () => {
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
        notifyNote({
            note_id: space.info.id,
            company_id: space.info.companyId,
            creator_id: currentUser.data.id,
            privacy_level: space.info.privacyLevel,
            space_content_id: editingNote.id,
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

    const handleSelectMention = (item) => {
        setMentionList((prev) => [...prev, item]);
    }

    // temp data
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
            id: '1443a0fd-d520-4b08-97be-7d8b863bfbe1',
            firstName: '윤',
            lastName: 'youngyoungyoungyoung',
            email: 'jiyoungy@zinnotech.com',
            profileUrl:
                'https://dev-zinno-contents-bucket.storage.googleapis.com/image/1443a0fd-d520-4b08-97be-7d8b863bfbe1/1443a0fd-d520-4b08-97be-7d8b863bfbe1.png?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=dev-contents-viewer%40testemv-349822.iam.gserviceaccount.com%2F20230417%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20230417T043045Z&X-Goog-Expires=900&X-Goog-SignedHeaders=host&X-Goog-Signature=941feb091a9dc77f05af17f4ec83335f4582eb1fc682524901f084b23515dff775ca821889d0baaed21ef5b523f7a19924f082d87217353a07fbdf55c287ef76160b968a32d53b423b07f88064984980d60853395133ac82be7c2ab0a924245c1c99b5f97f525c0b088dc1e1428d2f4e9d257fcb247aec475ea8cba8105e1baec281810d8b407c4cac448c17a4bf831d193f89dd0cef656e0d37cf9d58d726f6343f14187c1d985123b8b3d3b67cde51750fbb76964a92cf4d725418ea0b4db0de26b7ac108e6f5ebf3c87a83ec4e172d1a7e1cec810714d0a0b4c0451cd7d200519748441e253c7888aa57178c80af471aa759993ebc59e52a88e125b60653d',
        },
    ];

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
                handleSelectMention={handleSelectMention}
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
