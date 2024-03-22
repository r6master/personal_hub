import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/Icon/ContentIcon';
import { notifyEditNote } from '../../socket';
import TriggerMention from './TriggerMention';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { useSelector, useDispatch } from 'react-redux';
import { setSpaceSelectedNote } from '../../../../actions';

const EditNote = props => {
    const dispatch = useDispatch();
    const { setIsEditMode, note, setNotificationStatus, beforeHistoryNote, resetBeforeHistoryNote } = props;
    const spaceId = useSelector(state => state.space.info.id);


    const [description, setDescription] = React.useState('');
    const [isImgError, setIsImgError] = React.useState(false);
    const [mentionList, setMentionList] = React.useState([]);
    const [mentions, setMentions] = React.useState([]);
    const [isSave, setIsSave] = React.useState(true);

    React.useEffect(() => {
        if(!note) return;
        let data = note.description;
        const reg = new RegExp(/\\\@.*?\\\@/, 'g');
        const mentionUsers = data.match(reg);
        if (mentionUsers) {
            for (let user of mentionUsers) {
                let tmp = user.substring(2, user.length - 2);
                const mReg = new RegExp(`\\\\\@${tmp}\\\\\@`, 'g');
                data = data.replaceAll(mReg, `@${tmp}`);
                setMentions(prev => [...prev, { value: `@${tmp}`, key: null }]);
                // setMentionList((prev) => [...prev, {value: `@${tmp}`, key: null}]);
            }
        }
        setDescription(data);
    }, [note]);

    const handleCancel = async () => {
        if (!isSave) return;
        if (beforeHistoryNote && beforeHistoryNote.id) {
            dispatch(setSpaceSelectedNote(beforeHistoryNote.id));
        } else {
            dispatch(setSpaceSelectedNote(null));
        }

        resetBeforeHistoryNote();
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
            let regexAll = new RegExp(mention.value, 'g');
            tmpData = tmpData.replaceAll(regexAll, `\\${mention.value}\\@`);
        }
        let tmp = li.filter(user => user.key !== null);
        let userList = tmp?.map(el => el.key)
        if (userList) {
            setIsSave(false);
            await axios.post(
                '/api/note_mention',
                { space_id: spaceId, users: userList },
                await checkTokenExpire(),
            );
        }
        notifyEditNote({
            id: note.id,
            description: tmpData,
        });
        setIsSave(true);
        if (beforeHistoryNote && beforeHistoryNote.id) {
            dispatch(setSpaceSelectedNote(beforeHistoryNote.id));
        } else {
            dispatch(setSpaceSelectedNote(null));
        }

        resetBeforeHistoryNote();
        setIsEditMode(false);
        setNotificationStatus({ open: true, success: true, text: 'Saved!' });
    };

    return (
        <>
            {note && (
                <div className="AddNote">
                    <div className="Header">
                        <ContentIcon type={note.type} size={24} />
                        <label className="Caption1">{note.title}</label>
                    </div>
                    <div
                        className="Thumbnail"
                        style={{
                            display: !note.url && 'none',
                            background: isImgError === true || !note.url ? '#F2F2F2' : '',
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
                        isSavePossible={isSave}
                        value={description}
                        setValue={setDescription}
                        limit={500}
                        classList={{
                            root: 'CustomInputContainer',
                            input: 'NoteMentioninput',
                            display: 'NoteInputDisplay',
                        }}
                        isAutoSize={false}
                        nameList={mentionList}
                        setNameList={setMentionList}
                        mentions={mentions}
                    />

                    <div className="Footer">
                        <button className="ButtonText4 CancelButton" onClick={handleCancel} disabled={!isSave}>
                            Cancel
                        </button>
                        <button className="ButtonText3 SaveButton" onClick={handleSave} disabled={!isSave}>
                            Save
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};
export default EditNote;
