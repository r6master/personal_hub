import React from 'react';
import '../../Style/Spaces.css';
import styles from '../../Style/SpaceResponsive.module.css'
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { useDispatch, useSelector } from 'react-redux';
import { notifyNote, notifyNoteV2, notifyOpenRequestContent } from '../../socket';
import * as types from '../../type';
import { fetchToken, checkTokenExpire } from '../../../../utils/auth';
import axios from 'axios';
import { resetSpaceTempNote } from '../../../../actions';
import TriggerMention from './TriggerMention';
import AudioRecoder from './AudioRecoder';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';
import useDisplay from '../../../../utils/CustomHooks/useDisplay';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const AddNote = props => {
    const { setisNoteCapture, setIsAddMode, editingNote, setNotificationStatus } =
    props;
    const dispatch = useDispatch();
    const {display} = useDisplay();
    const [description, setDescription] = React.useState('');
    const [title, setTitle] = React.useState('');

    const spaceInfo = useSelector(state => state.space.info);
    const notes = useSelector(state => state.space.notes);

    const [isImgError, setIsImgError] = React.useState(false);
    const [mentionList, setMentionList] = React.useState([]);
    const [isSave, setIsSave] = React.useState(true);
    const [audioBlob, setAudioBlob] = React.useState(null);
    const [tempThumbnail, setTempThumbnail] = React.useState(null);



    
    React.useEffect(()=> {
        if(notes?.temp_data){
            const url = window.URL.createObjectURL(notes.temp_data.file);
            console.log(url, notes.temp_data.file)
            setTempThumbnail(url)
        }
    },[notes?.temp_data])

    React.useEffect(() => {
        let title = '';
        if (editingNote.info.type === types.AR_CAM_TOOL) {
            title = `${editingNote.open_by.first_name} ${editingNote.open_by.last_name}'s Cam`;
        } else if (editingNote.info.type === types.SCREEN_SHARE_TOOL) {
            title = `${editingNote.open_by.first_name} ${editingNote.open_by.last_name}'s Screen`;
        } else {
            title = editingNote.info.title;
        }
        setTitle(title);
    }, [editingNote]);

    const handleCancel = async () => {
        if (!isSave) return;
        // await axios.delete('/api/resource', {
        //     headers: { Authorization: `Bearer ${fetchToken()}` },
        //     data: { id: editingNote.contentId },
        // });
        setIsAddMode(false);
        setisNoteCapture(false);
        dispatch(resetSpaceTempNote())
        // dispatch(resetSpaceTempNote(editingNote.contentId))
    };

    const handleSave = async () => {
        let formData = new FormData();
        let tmpData = description;
        if (mentionList) {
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
            let userList = li.map(el => el.key);
            if (userList) {
                setIsSave(false);
                await axios.post('/api/note_mention', {space_id: spaceInfo.id, users: userList}, await checkTokenExpire(),);
            }
        }

        formData.append('file', notes.temp_data.file);
        await convertResizeThumbnail(
            notes.temp_data.file,
            THUMBNAIL_WIDTH,
            THUMBNAIL_HEIGHT
        ).then(async (thumbnailData) => {
            formData.append('thumbnail_file', thumbnailData.file);
        });

        if(audioBlob){
            formData.append('audio_file',audioBlob);
            formData.append('audio_size',audioBlob.size);
        }

        //auto create title
        const date = new Date();
        const captureTitle = `note-${title}-${formatTimeYYMMDDHHmmss(date)}`;

        formData.append('note_id', spaceInfo.id)
        formData.append('privacy_level', spaceInfo.privacy_level)
        formData.append('space_content_id', editingNote.info.id)
        formData.append('title', title)
        formData.append('capture_title', captureTitle)
        formData.append('description', tmpData)
        formData.append('size', notes.temp_data.file.size)

        const response = await axios.post('/api/note', formData, await checkTokenExpire());

        const {is_success, message, data} = response.data

        if(is_success){
            setIsAddMode(false);
            setisNoteCapture(false);
            dispatch(resetSpaceTempNote());
            notifyNoteV2({note_item_id: data.note_item_id})
            setNotificationStatus({ open: true, success: true, text: 'Saved!' });
        } else {
            console.error(message)
        }

 
    };

    const handleAudioBlob = (blob) => {
        setAudioBlob(blob)
    }

    const handleTranscriptText = (text) => {
        setDescription(text)
    }

    const disableSaveButton = (isDisabled) => {
        setIsSave(isDisabled)
    }

    return (
        <div className={`AddNote ${display === 'mobile' ? styles.AddNoteMobile: null}`} > 
            <div className="Header">
                <ContentIcon type={editingNote.info.type} size={24} />
                <label className="Caption1">{title}</label>
            </div>
            <div
                className="Thumbnail"
                style={{
                    display:
                        editingNote &&
                        !editingNote.file &&
                        'none',
                    background:
                        isImgError === true || !editingNote?.file ? '#F2F2F2' : '',
                }}
            >
                <img
                    src={
                        tempThumbnail 
                    }
                    onError={e => {
                        e.onError = null;
                        setIsImgError(true);
                        e.target.style = 'display: none';
                    }}
                ></img>
            </div>
            <TriggerMention
                isSavePossible={isSave}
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
            
            <AudioRecoder handleAudioBlob={handleAudioBlob} handleTranscriptText={handleTranscriptText} disableSaveButton={disableSaveButton} audioBlob={audioBlob}></AudioRecoder>
            
            <div className="Footer">
            {/* <img src={tempThumbnail} alt="" /> */}
                <button className="ButtonText4 CancelButton" onClick={handleCancel} disabled={!isSave}>
                    Cancel
                </button>
                <button className="ButtonText3 SaveButton" onClick={handleSave} disabled={!isSave}>
                    Save
                </button>
            </div>
        </div>
    );
};
export default AddNote;
