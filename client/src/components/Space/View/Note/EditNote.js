import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { useSelector } from 'react-redux';
import { notifyEditNote } from '../../socket';
import TriggerMention from './TriggerMention';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';

const EditNote = props => {
    const { setIsEditMode, note, setNotificationStatus, users } = props;
    const [description, setDescription] = React.useState('');
    const [isImgError, setIsImgError] = React.useState(false);
    const [mentionList, setMentionList] = React.useState([]);
    const [mentions, setMentions] = React.useState([]);
    const space = useSelector(state => state.space);

    React.useEffect(() => {
        let data = note.description;
        const reg = new RegExp(/\\\@.*?\\\@/, 'g');
        const mentionUsers = data.match(reg);
        if (mentionUsers) {
            for (let user of mentionUsers) {
                let tmp = user.substring(2, user.length - 2);
                const mReg = new RegExp(`\\\\\@${tmp}\\\\\@`, 'g');
                data = data.replaceAll(mReg, `@${tmp}`);
                setMentions((prev) => [...prev, { value: `@${tmp}`, key: null }]);
                // setMentionList((prev) => [...prev, {value: `@${tmp}`, key: null}]);
            }
        }
        setDescription(data)
    }, [note])

    const handleCancel = async () => {
        setIsEditMode(false);
    };

    const handleSave = async () => {
        let tmpData = description;
        const li = [...mentionList, ...mentions].reduce((acc, cur) => {
            const x = acc.find(item => item.value === cur.value);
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
        const request = await axios.post('/api/note_mention', {space_id: space.info.id, users: userList}, await checkTokenExpire(),);
        console.log(request.data);
        notifyEditNote({
            id: note.id,
            description: tmpData,
        })
        setIsEditMode(false);
        setNotificationStatus({ open: true, success: true, text: 'Saved!' });
    };

    return (
        <div className="AddNote">
            <div className="Header">
                <ContentIcon type={note.type} size={24} />
                <label className="Caption1">{note.title}</label>
            </div>
            <div
                className="Thumbnail"
                style={{
                    display:!note.url && 'none',
                    background:
                        isImgError === true || !note.url ? '#F2F2F2' : '',
                }}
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
            <TriggerMention
                users={users}
                value={description} 
                setValue={setDescription}
                limit={500}
                classList={{root: 'CustomInputContainer', input: 'NoteMentioninput', display: 'NoteInputDisplay'}}
                isAutoSize={false}
                nameList={mentionList}
                setNameList={setMentionList}
                mentions={mentions}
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
export default EditNote;
