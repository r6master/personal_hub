import React from 'react';
import styles from '../../Style/Space.module.css';
// import mentionStyles from '../../Style/MentionStyle.module.css';

import { Mention, MentionsInput } from 'react-mentions';
import ReactMentionStyle from '../../Style/ReactMentionStyle';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { useSelector } from 'react-redux';
import UserAvatar from '../../../Common/Info/UserAvatar';

function NoteInput({text, onChangeText, onAddUser, addedUser}) {


    const currentUser = useSelector(state => state.current_user.data);

    const [userList, setUserList] = React.useState([]);

    const inputRef = React.useRef();

    const handleChange = e => {
        const newText = e.target.value;
        onChangeText(newText);

    };

    const handleKeyDown = event => {
        // Trigger a rerender when the trigger character is pressed
        if (event.which === 50 && event.key === '@') {
            setUserList([...userList]); // force a rerender
        }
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

    return (
        <div className={styles.TextArea}>
        <MentionsInput
            value={text}
            onChange={handleChange}
            style={ReactMentionStyle}
            // classNames={mentionStyles}
            className={styles.MentionsInput}
            allowSuggestionsAboveCursor={true}
            onKeyDown={handleKeyDown}
            inputRef={inputRef}
        >
            <Mention
                data={fetchUserSuggestion}
                trigger="@"
                markup="@[__display__]"
                displayTransform={username => `@${username}`}
                className={styles.Mention}
                onAdd={(id, display) =>
                    onAddUser([...addedUser, { id, name: `${display}` }])
                }
                renderSuggestion={(suggestion, search, highlightedDisplay) => {
                    return (
                        <div className={styles.Suggestion}>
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
    </div>
    );
}

export default NoteInput;