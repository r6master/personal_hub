import React from 'react';
import { render } from 'react-dom';
import UserAvatar from '../../../Common/ETC/UserAvatar';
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

    React.useEffect(() => {
        inputRef.current.scrollTop = inputRef.current.scrollHeight;
        const displayTextarea = document.querySelector(`.${classList.display}`);
        if (displayTextarea) {
            displayTextarea.scrollTop = displayTextarea.scrollHeight;
        }
    }, [value]);

    const getCursorXY = (input, selectionPoint) => {
        const { offsetLeft: inputX, offsetTop: inputY } = input;
        const div = document.createElement('div');
        const copyStyle = getComputedStyle(input);
        for (const prop of copyStyle) {
            div.style[prop] = copyStyle[prop];
        }
        const inputValue = input.value;
        const textContent = inputValue.substr(0, selectionPoint);
        div.textContent = textContent;
        if (input.tagName === 'TEXTAREA') {
            div.style.height = '100%';
        }

        const span = document.createElement('span');
        span.textContent = inputValue.substr(selectionPoint) || ' ';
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

    const showCustomUI = async e => {
        const { currentTarget: input, which, type } = e;
        const {
            offsetHeight,
            offsetLeft,
            offsetTop,
            offsetWidth,
            scrollLeft,
            scrollTop,
            selectionStart,
            value,
        } = input;
        const { paddingRight, lineHeight } = getComputedStyle(input);

        const processClick = evt => {
            if (e !== evt && input.__CUSTOM_UI && !input.__CUSTOM_UI.contains(evt.target)) {
                toggleCustomUI();
            }
        };

        const toggleItem = (dir = 'next') => {
            const list = input.__CUSTOM_UI.querySelector('.MentionListBox');
            if (!input.__SELECTED_ITEM) {
                input.__SELECTED_ITEM = input.__CUSTOM_UI.querySelector('.MentionListItem');
                if (input.__SELECTED_ITEM) {
                    input.__SELECTED_ITEM.classList.add('MentionListBox--active');
                }
            } else {
                input.__SELECTED_ITEM.classList.remove('MentionListBox--active');
                let nextActive = input.__SELECTED_ITEM[`${dir}ElementSibling`];
                if (!nextActive && dir === 'next') nextActive = list.firstChild;
                else if (!nextActive) nextActive = list.lastChild;
                input.__SELECTED_ITEM = nextActive;
                if (nextActive) nextActive.classList.add('MentionListBox--active');
            }
        };

        // todo 1. @ 가 있는 한, 검색어 일치 항목이 없어서 suggestion 이 닫혔어도 다시 일치하는 검색어를 입력하면 열려야 함. 추가 구현 필요!
        // todo 2. 검색해서 리스트 필터되었을 때 suggestion 위치 약간 조정 필요
        const filterList = async () => {
            const filter = value.slice(input.__EDIT_START + 1, selectionStart).toLowerCase();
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
            const suggestedList = document.createElement('div');
            suggestedList.classList.add('MentionListBox');

            if (!filteredSuggestions.length) {
                suggestedList.style.visibility = 'hidden';
            }

            filteredSuggestions.forEach(entry => {
                const entryItem = document.createElement('div');
                entryItem.classList.add('MentionListItem');
                entryItem.setAttribute('key', `${entry.id}`);

                const item = (
                    <>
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
                    </>
                );
                render(item, entryItem);
                suggestedList.appendChild(entryItem);
            });

            if (input.__CUSTOM_UI) {
                if (input.__CUSTOM_UI.firstChild)
                    input.__CUSTOM_UI.replaceChild(suggestedList, input.__CUSTOM_UI.firstChild);
                else {
                    input.__CUSTOM_UI.appendChild(suggestedList);
                }
                // 필터에 따라 top 위치 수정
                const { y } = getCursorXY(input, selectionStart);

                let newTop = Math.min(
                    y - scrollTop,
                    offsetTop + offsetHeight - parseInt(lineHeight, 10),
                );

                const mentionBoxPos = input.__CUSTOM_UI?.getBoundingClientRect();
                if (newTop + mentionBoxPos?.height >= offsetHeight + offsetTop + 32) {
                    newTop = newTop - mentionBoxPos?.height - 32;
                }
                input.__CUSTOM_UI.style.top = `${newTop}px`;
            }
        };

        const selectItem = async (selected, click = false) => {
            if (!selected) return;
            const name = selected.childNodes[1].wholeText;
            const key = selected.getAttribute('key');
            const searchKeyword = input.value.substr(selectionStart) || '';
            const start = input.value.slice(0, input.__EDIT_START);
            const end = input.value.slice(
                click ? selectionStart + searchKeyword.length : selectionStart,
                input.value.length,
            );
            if (start.length + end.length + name.length + 1 > limit) return null;
            setValue(`${start}@${name}${end}`);
            setNameList(prev => [...prev, { value: `@${name}`, key: key }]);
            // handleSelectMention({key: key, value: `@${name}`});
        };

        const clickItem = async e => {
            e.preventDefault();
            if (e.target.tagName === 'DIV') {
                input.focus();
                await toggleCustomUI();
                selectItem(e.target, true);
            }
        };

        const toggleCustomUI = async () => {
            try {
                input.__EDIT_START = selectionStart;
                input.__IS_SHOWING_CUSTOM_UI = !input.__IS_SHOWING_CUSTOM_UI;

                if (input.__IS_SHOWING_CUSTOM_UI && !input.__CUSTOM_UI) {
                    input.__CUSTOM_UI = document.createElement('div');
                    input.__CUSTOM_UI.classList.add('MentionList');
                    let el = document.getElementsByClassName('Notes')[0];
                    el.appendChild(input.__CUSTOM_UI);
                    input.__CUSTOM_UI.addEventListener('click', clickItem);
                    document.addEventListener('click', processClick);
                } else {
                    input.__CUSTOM_UI.removeEventListener('click', clickItem);
                    let el = document.getElementsByClassName('Notes')[0];
                    el.removeChild(input.__CUSTOM_UI);
                    document.removeEventListener('click', processClick);
                    input.__CUSTOM_UI = null;
                }

                if (input.__IS_SHOWING_CUSTOM_UI && input.__CUSTOM_UI) {
                    input.__CUSTOM_UI.style.visibility = 'hidden';
                    // 초기 위치 선정
                    await filterList();
                    const { x, y } = getCursorXY(input, selectionStart);
                    const paddingRight = '8';
                    const newLeft = Math.min(
                        x - scrollLeft,
                        offsetLeft + offsetWidth - parseInt(paddingRight, 10),
                    );

                    const mentionBoxPos = input.__CUSTOM_UI?.getBoundingClientRect();
                    if (mentionBoxPos) {
                        // gap 8px, paddingRight 8px, paddingLeft 8px, send icon width 24px
                        let gap = isAutoSize ? 48 : 32;
                        if (newLeft + Math.floor(mentionBoxPos?.width) > offsetWidth + gap) {
                            input.__CUSTOM_UI.style.right = '32px';
                        } else {
                            input.__CUSTOM_UI.style.left = `${newLeft}px`;
                        }
                        if (mentionBoxPos?.height) input.__CUSTOM_UI.style.visibility = 'visible';
                    }
                } else return;
            } catch (e) {
                if (process.env.REACT_APP_START_TYPE === 'development') {
                    console.log('[ERROR] ' + e.message);
                }
            }
        };

        const previousChar = value.charAt(selectionStart - 1).trim();
        if ((which === 50 && e.key === '@') && previousChar === '') {
            toggleCustomUI();
        } else if (input.__IS_SHOWING_CUSTOM_UI) {
            switch (which) {
                // end key
                case 35:
                // space bar key
                case 32:
                    toggleCustomUI();
                    break;
                // backspace key
                case 8:
                    if (selectionStart === input.__EDIT_START) {
                        toggleCustomUI();
                    } else await filterList();
                    break;
                // enter key
                case 13:
                    if (input.__SELECTED_ITEM) {
                        e.preventDefault();
                        await selectItem(input.__CUSTOM_UI.querySelector('.MentionListBox--active'));
                        toggleCustomUI();
                    } else {
                        toggleCustomUI();
                    }
                    break;
                // top arrow key
                case 38:
                // bottom arrow key
                case 40:
                    if (type === 'keydown') {
                        e.preventDefault();
                        toggleItem(which === 38 ? 'previous' : 'next');
                    }
                    break;
                // left arrow key
                case 37:
                // right arrow key
                case 39:
                    if (selectionStart < input.__EDIT_START + 1) toggleCustomUI();
                    break;
                default:
                    await filterList();
                    break;
            }
        }
    };

    React.useEffect(() => {
        const showCustomUITextArea = document.querySelector(`.${classList.input}`);
        if (showCustomUITextArea) {
            showCustomUITextArea.addEventListener('keypress', showCustomUI);
            showCustomUITextArea.addEventListener('keydown', showCustomUI);
            showCustomUITextArea.addEventListener('keyup', showCustomUI);
            if (isAutoSize === false) resizeDisplay();
        }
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
        </div>
    );
};

export default TriggerMention;
