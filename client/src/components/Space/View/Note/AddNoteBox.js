import React from 'react';
import styles from '../../Style/Space.module.css';
import mentionStyles from '../../Style/MentionStyle.module.css';

import Edit2 from '../../../Common/Icon/Edit2';
import { useDispatch, useSelector } from 'react-redux';
import { setSpaceCapturedContent } from '../../../../actions';
import { MentionsInput, Mention } from 'react-mentions';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import ReactMentionStyle from '../../Style/ReactMentionStyle';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';

const AddNoteBox = ({ setIsNoteCapture }) => {
    const spaceContents = useSelector(state => state.space.contents);
    const currentUser = useSelector(state => state.current_user.data);

    const [text, setText] = React.useState('');
    const [userList, setUserList] = React.useState([]);
    const [selectedUser, setSelectedUser] = React.useState([])
    const dispatch = useDispatch();
    const addNoteBoxRef = React.useRef();



    const handleChange = e => {
        const newText = e.target.value
        setText(newText);
        let filteredSelectedUser = []
        selectedUser.filter((user)=> {
            const isUserSelected = newText.search(user.name) 
            if(isUserSelected !== -1){
                filteredSelectedUser.push(user)
            }
        })
    };

    const fetchUserSuggestion = async (keyword, callback) => {
        const request = await axios.get(
            `/api/company_user?company_id=${
                currentUser.company_id
            }&status=all&keyword=${keyword.toLowerCase()}&sort_key=first_name&sort_order=asc&page=${0}&limit=${5}`,
            await checkTokenExpire(),
        );

        const { is_success, result } = request.data;

        if (is_success) {
            const fetchedUser = result.users;

            const suggestionList = fetchedUser.map(user => {
                return {
                    id: user.id,
                    display: `${user.first_name} ${user.last_name}`,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    profileUrl: user.profile_url,
                };
            });
            callback(suggestionList);
            setUserList(suggestionList);
        }

    };

    const handleKeyDown = event => {
        // Trigger a rerender when the trigger character is pressed
        if (event.which === 50 && event.key === '@') {
            setUserList([...userList]); // force a rerender
        }
    };

    return (
        <div className={styles.NoteFooter}>
            <button
                className={styles.NoteOptionButton}
                onClick={() => {
                    dispatch(setSpaceCapturedContent(spaceContents[1].space_content_id));
                    setIsNoteCapture(true);
                }}
            >
                +
            </button>
            <MentionsInput
                value={text}
                onChange={handleChange}
                style={ReactMentionStyle}
                className={styles.MentionsInput}
                allowSuggestionsAboveCursor={true}
                onKeyDown={handleKeyDown}
            >
                <Mention
                    data={fetchUserSuggestion}
                    trigger="@"
                    markup="@[__display__]"
                    displayTransform={username => `@${username}`}
                    className={styles.Mention}
                    onAdd={(id,display)=> setSelectedUser([...selectedUser,{id, name:display}])}
                    renderSuggestion={(suggestion, search, highlightedDisplay) => {
                        console.log(search, text)
                        return (
                            <div className={styles.Suggestion} onCl>
                                <UserAvatar
                                    user={{
                                        first_name: suggestion.firstName,
                                        last_name: suggestion.lastName,
                                        profile_url: suggestion.profileUrl,
                                    }}
                                    size={24}
                                />
                                {highlightedDisplay}
                            </div>
                        );
                    }}
                />
            </MentionsInput>

            <Edit2 />
        </div>
    );
};

export default AddNoteBox;
