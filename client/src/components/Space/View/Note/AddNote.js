import React from 'react';
import '../../Style/Spaces.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { useDispatch, useSelector } from 'react-redux';
import { notifyNote } from '../../socket';
import * as types from '../../type';
import { fetchToken } from '../../../../utils/auth';
import axios from 'axios';
import { removeSpaceTempNote } from '../../../../actions';
import { MentionsInput, Mention } from 'react-mentions';

const AddNote = props => {
    const { setIsNote, setIsAddMode, setEditingNote, editingNote, setNotificationStatus } =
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
        // setNote(null);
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
        // setNote(null);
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
            id: 2,
            firstName: '윤',
            lastName: 'youngyoungyoungyoung',
            email: 'jiyoungy@zinnotech.com',
            profileUrl:
                'https://dev-zinno-contents-bucket.storage.googleapis.com/image/1443a0fd-d520-4b08-97be-7d8b863bfbe1/1443a0fd-d520-4b08-97be-7d8b863bfbe1.png?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=dev-contents-viewer%40testemv-349822.iam.gserviceaccount.com%2F20230406%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20230406T062842Z&X-Goog-Expires=900&X-Goog-SignedHeaders=host&X-Goog-Signature=3783245ee04b95ad8180ff11593eeadf6bb4c6296508395c4834af5ba84ac83abd01a872fc93f185631b3565ed81c9da1a83ccac3e3e31dcf1130d21cf610e9b38bcb99693a8d73afead932d0da16f24398b94e0536cc2d56e9049f9b1984b0db15730213a442833a5eb2597e7d4ffcdebb1aa9ed30e6cea7e27ef48d9e359a877f6c18a2a8157fd15fae7f27207cdd1ebc6384e949957b87a87d3b3c7f4897b5b279a749b40645aa2f9fd1d65766ccca38406acf5a88c5e46654a13c4e706321cfab86302ac3ef79cd9fa70401bf1aa97d682fefa047639ddb7c0f07d83fc718c244f12e054e33f28e2c47741dca1a2b8f763a30c8d45dab4d6d8e15d75fc67',
        },
    ];

    const renderUser = (user, search, highlightedDisplay, index, focused) => {
        // console.log(user, search, highlightedDisplay, index, focused);
        if (!user) return null;
        return (
            <div className="MentionListItem" key={user.id}>
                <UserAvatar user={{first_name: user.firstName, last_name: user.lastName, profile_url : user.profileUrl}} size={24} />
                {highlightedDisplay}
            </div>
        )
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
            <MentionsInput
                className="MentionInput InputText"
                value={description}
                onChange={handleChangeDescription}
                placeholder="Add note..."
                // suggestionsPortalHost={}
                customSuggestionsContainer={child => {
                    return (
                        <div className="MentionSuggestions">
                            {child.map((el, idx) => (
                                <div className="MentionListBox" key={child[idx].props.id}>
                                    {el}
                                </div>
                            ))}
                        </div>
                    );
                }}
            >
                <Mention
                    appendSpaceOnAdd
                    trigger="@"
                    data={
                        users?.map(v => ({ ...v, display: `${v.firstName} ${v.lastName}` })) || []
                    }
                    renderSuggestion={renderUser}
                    displayTransform={(id, display) => `@${display}`}
                    className="MentionDisplay"
                />
            </MentionsInput>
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
