import React from 'react';
import UserAvatar from '../../../Common/Info/UserAvatar';
import Highlighter from 'react-highlight-words';
import { TextareaAutosize } from '@mui/material';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { useSelector } from 'react-redux';

const TriggerMention = props => {
    const {
        value,
        setValue,
        placeholder,
        limit,
        classList,
        isAutoSize,
        nameList,
        setNameList,
        mentions,
        isSavePossible,
    } = props;

    const inputRef = React.useRef(null);
    const currentUser = useSelector(state => state.current_user.data);
    const mentionRef = React.useRef(null);
    const inputAttribute = React.useRef({
        isShow: false,
        editStart: 0,
        selectionStart: 0,
    });
    const [filteredList, setFilteredList] = React.useState([]);
    const selectedRef = React.useRef(null);

    React.useEffect(() => {
        const showCustomUITextArea = document.querySelector(`.${classList.input}`);
        if (showCustomUITextArea) {
            showCustomUITextArea.addEventListener('keypress', showCustomUI);
            showCustomUITextArea.addEventListener('keydown', showCustomUI);
            showCustomUITextArea.addEventListener('keyup', showCustomUI);
            if (isAutoSize === false) resizeDisplay();
        }
        return () => {
            if (showCustomUITextArea) {
                showCustomUITextArea.removeEventListener('keypress', showCustomUI);
                showCustomUITextArea.removeEventListener('keydown', showCustomUI);
                showCustomUITextArea.removeEventListener('keyup', showCustomUI);
            }
        };
    }, []);

    React.useEffect(() => {
        if (isAutoSize === false) {
            const observer = new ResizeObserver(() => {
                resizeDisplay();
            });
            if (inputRef.current) {
                observer.observe(inputRef.current);
            }
            return () => {
                if (inputRef.current) {
                    observer.unobserve(inputRef.current);
                }
            };
        } else return;
    }, []);

    const resizeDisplay = () => {
        const showCustomUITextArea = document.querySelector(`.${classList.input}`);
        if (showCustomUITextArea) {
            const inputPos = showCustomUITextArea.getBoundingClientRect();
            let height = Math.min(inputPos.height, 652);
            const displayTextarea = document.querySelector(`.${classList.display}`);
            displayTextarea.style.maxHeight = `${height}px`;
            showCustomUITextArea.style.maxHeight = `${height}px`;
            displayTextarea.style.overflowY = 'scroll';
            showCustomUITextArea.style.overflowY = 'scroll';
        }
    };

    React.useEffect(() => {
        inputRef.current.scrollTop = inputRef.current.scrollHeight;
        const displayTextarea = document.querySelector(`.${classList.display}`);
        if (displayTextarea) {
            displayTextarea.scrollTop = displayTextarea.scrollHeight;
        }
    }, [value]);

    const handleClickOutside = event => {
        if (mentionRef.current && !mentionRef.current.contains(event.target)) {
            toggleCustomUI();
        }
    };

    const getCursorXY = input => {
        const { offsetLeft: inputX, offsetTop: inputY } = input;
        const div = document.createElement('div');
        div.classList.add(classList.input);
        div.classList.add('InputText');
        const inputValue = input.value;
        const textContent = inputValue.substr(0, inputAttribute.current.selectionStart);
        div.textContent = textContent;
        if (input.tagName === 'TEXTAREA') {
            div.style.height = '100%';
        }

        const span = document.createElement('span');
        span.textContent = inputValue.substr(inputAttribute.current.selectionStart) || ' ';
        div.appendChild(span);
        let el = document.getElementsByClassName('Notes')[0];
        el.appendChild(div);
        const { offsetLeft: spanX, offsetTop: spanY } = span;
        el.removeChild(div);
        return {
            x: inputX + spanX,
            y: inputY + spanY,
        };
    };

    const filterList = async () => {
        const filter = inputRef.current.value
            .slice(inputAttribute.current.editStart + 1, inputAttribute.current.selectionStart)
            .toLowerCase();
        const request = await axios.get(
            `/api/company_user?company_id=${
                currentUser.company_id
            }&status=all&keyword=${filter}&sort_key=first_name&sort_order=asc&page=${0}&limit=${5}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        let filteredSuggestions = [];
        if (is_success) {
            filteredSuggestions = result.users;
        }
        setFilteredList(filteredSuggestions);

        const box = document.querySelector('.MentionListBox');
        if (!filteredSuggestions.length) {
            box.style.visibility = 'hidden';
        } else {
            box.style.visibility = 'visible';
        }
        if (mentionRef.current) {
            const { y } = getCursorXY(inputRef.current);
            const inputStyle = getComputedStyle(inputRef.current);

            let newTop = Math.min(
                y - inputRef.current.scrollTop,
                inputRef.current.offsetTop +
                    inputRef.current.offsetHeight -
                    parseInt(inputStyle.lineHeight, 10),
            );

            const mentionBoxPos = mentionRef.current?.getBoundingClientRect();
            if (
                newTop + mentionBoxPos?.height >=
                inputRef.current.offsetHeight + inputRef.current.offsetTop + 32
            ) {
                newTop = newTop - mentionBoxPos?.height - 32;
            }
            mentionRef.current.style.top = `${newTop}px`;
        }
    };

    const selectItem = async (selected, click = false) => {
        if (!selected) return;
        const name = selected.childNodes[1].wholeText;
        const key = selected.getAttribute('key') || selected.getAttribute('id');
        const searchKeyword =
            inputRef.current.value.substr(inputAttribute.current.selectionStart) || '';
        const start = inputRef.current.value.slice(
            0,
            click ? inputAttribute.current.editStart - searchKeyword.length : inputAttribute.current.editStart,
        );
        const end = inputRef.current.value.slice(
            click
                ? inputAttribute.current.selectionStart + searchKeyword.length
                : inputAttribute.current.selectionStart,
            inputRef.current.value.length,
        );
        if (start == undefined || end == undefined) return;
        if (start.length + end.length + name.length + 1 > limit) return null;
        setValue(`${start}@${name}${end}`);
        setNameList(prev => [...prev, { value: `@${name}`, key: key }]);
        // handleSelectMention({key: key, value: `@${name}`});
    };

    const clickItem = async e => {
        e.preventDefault();
        if (e.target.tagName === 'DIV') {
            inputRef.current.focus();
            await toggleCustomUI();
            selectItem(e.target, true);
        }
    };

    const toggleItem = (dir = 'next') => {
        const list = mentionRef.current.querySelector('.MentionListBox');
        if (!selectedRef.current) {
            selectedRef.current =  mentionRef.current.querySelector('.MentionListItem');
            if (selectedRef.current) {
                selectedRef.current.classList.add('MentionListBox--active');
            }
        } else {
            selectedRef.current.classList.remove('MentionListBox--active');
            let nextActive = selectedRef.current[`${dir}ElementSibling`];
            if (!nextActive && dir === 'next') nextActive = list.firstChild;
            else if (!nextActive) nextActive = list.lastChild;
            selectedRef.current = nextActive;
            if (nextActive) nextActive.classList.add('MentionListBox--active');
        }
    };

    const toggleCustomUI = async () => {
        try {
            await filterList();
            inputAttribute.current.isShow = !inputAttribute.current.isShow;
            const box = document.querySelector('.MentionList');

            if (inputAttribute.current.isShow) {
                box.style.display = 'block';
                box.style.visibility = 'hidden';
                box.addEventListener('click', clickItem);
                document.addEventListener('click', handleClickOutside);
            } else {
                box.style.display = 'none';
                box.removeEventListener('click', clickItem);
                document.removeEventListener('click', handleClickOutside);
            }

            if (inputAttribute.current.isShow && box) {
                // 초기 위치 선정

                const { x, y } = getCursorXY(
                    inputRef.current,
                );
                const paddingRight = '8';
                const newLeft = Math.min(
                    x - inputRef.current.scrollLeft,
                    inputRef.current.offsetLeft +
                        inputRef.current.offsetWidth -
                        parseInt(paddingRight, 10),
                );
                const mentionBoxPos = box?.getBoundingClientRect();
                if (mentionBoxPos) {
                    // gap 8px, paddingRight 8px, paddingLeft 8px, send icon width 24px
                    let gap = isAutoSize ? 48 : 32;
                    if (
                        newLeft + Math.floor(mentionBoxPos?.width) >
                        inputRef.current.offsetWidth + gap
                    ) {
                        box.style.left = 'auto';
                        box.style.right = '32px';
                    } else {
                        box.style.left = `${newLeft}px`;
                        box.style.right = 'auto';
                    }
                    if (mentionBoxPos?.height) box.style.visibility = 'visible';
                }
            } else return;
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const showCustomUI = async e => {
        const input = e.currentTarget;
        inputAttribute.current.selectionStart = input.selectionStart;

        const previousChar = input.value.charAt(inputAttribute.current.selectionStart - 1).trim();
        if (e.which === 50 && e.key === '@' && previousChar === '' && input.value.length + 2 < limit) {
            inputAttribute.current.editStart = inputAttribute.current.selectionStart;
            toggleCustomUI();
        } else if (inputAttribute.current.isShow) {
            switch (e.which) {
                // end key
                case 35:
                // space bar key
                case 32:
                    toggleCustomUI();
                    break;
                // backspace key
                case 8:
                    if (inputAttribute.current.selectionStart === inputAttribute.current.editStart) {
                        toggleCustomUI();
                    } else await filterList();
                    break;
                // enter key
                case 13:
                    if (selectedRef.current) {
                        e.preventDefault();
                        await selectItem(mentionRef.current.querySelector('.MentionListBox--active'));
                        toggleCustomUI();
                    } else {
                        e.preventDefault();
                        await selectItem(mentionRef.current.querySelector('.MentionListBox').childNodes[0]);
                        toggleCustomUI();
                    }
                    break;
                // top arrow key
                case 38:
                // bottom arrow key
                case 40:
                    if (e.type === 'keydown') {
                        e.preventDefault();
                        toggleItem(e.which === 38 ? 'previous' : 'next');
                    }
                    break;
                // left arrow key
                case 37:
                // right arrow key
                case 39:
                    if (inputAttribute.current.selectionStart < inputAttribute.current.editStart + 1) toggleCustomUI();
                    break;
                default:
                    await filterList();
                    break;
            }
        }
    };

    const handleChangeInput = e => {
        if (isSavePossible === false) return;
        const { value } = e.target;
        // let val = value.replace(/\n/g, ' ');
        if (value.length > limit) {
            value = value.slice(0, limit);
        }
        setValue(value);
    };

    const handleInputClick = () => {
        if (isSavePossible === false) return;
        if (!inputRef.current) return;
        inputRef.current.focus();
    };

    return (
        <div className={classList.root} onClick={handleInputClick}>
            {isAutoSize === true ? (
                <TextareaAutosize
                    className={'InputText ' + classList.input}
                    maxLength={limit}
                    minrows={1}
                    // maxrows={7}
                    placeholder={placeholder}
                    onChange={handleChangeInput}
                    value={value}
                    ref={inputRef}
                    spellCheck={false}
                />
            ) : (
                <textarea
                    className={'InputText ' + classList.input}
                    maxLength={limit}
                    id="description"
                    name="description"
                    minrows={1}
                    placeholder={placeholder}
                    onChange={handleChangeInput}
                    value={value}
                    ref={inputRef}
                    spellCheck={false}
                />
            )}
            <Highlighter
                className={'InputText ' + classList.display}
                highlightClassName="MentionDisplay"
                unhighlightClassName="InputDisplay"
                searchWords={[...nameList, ...mentions].map(el => {
                        return el.value;
                    })}
                textToHighlight={value}
            />
            <div
                className="MentionList"
                ref={mentionRef}
            >
                <div className="MentionListBox">
                    {filteredList.map(entry => {
                        return (
                            <div key={entry.id} id={entry.id} className="MentionListItem">
                                <UserAvatar
                                    user={{
                                        first_name: entry.first_name,
                                        last_name: entry.last_name,
                                        profile_url: entry.profile_url,
                                    }}
                                    size={24}
                                    isAvatarTooltip={false}
                                />
                                {entry.first_name} {entry.last_name}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default TriggerMention;