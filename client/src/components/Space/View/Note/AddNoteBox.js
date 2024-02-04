import React from 'react';
import styles from '../../Style/Space.module.css';
import Edit2 from '../../../Common/Icon/Edit2';
import { useDispatch, useSelector } from 'react-redux';
import { setSpaceCapturedContent } from '../../../../actions';
import TriggerMention from './TriggerMention';

const AddNoteBox = ({ setIsNoteCapture }) => {
    const spaceContents = useSelector(state => state.space.contents);

    const [text, setText] = React.useState('');
    const [mentionList, setMentionList] = React.useState([]);
    // const [lineCount, setLineCount] = React.useState(1)
    const dispatch = useDispatch();
    const addNoteBoxRef = React.useRef();

    const lineCount = React.useMemo(() => {
        if (!text || !addNoteBoxRef.current) return;

        let _buffer;
        if (_buffer == null) {
            _buffer = document.createElement('textarea');
            _buffer.style.border = 'none';
            _buffer.style.height = '0';
            _buffer.style.overflow = 'hidden';
            _buffer.style.padding = '0';
            _buffer.style.position = 'absolute';
            _buffer.style.left = '0';
            _buffer.style.top = '0';
            _buffer.style.zIndex = '-1';
            document.body.appendChild(_buffer);
        }

        var cs = window.getComputedStyle(addNoteBoxRef.current);
        var pl = parseInt(cs.paddingLeft);
        var pr = parseInt(cs.paddingRight);
        var lh = parseInt(cs.lineHeight);

        // [cs.lineHeight] may return 'normal', which means line height = font size.
        if (isNaN(lh)) lh = parseInt(cs.fontSize);

        // Copy content width.
        _buffer.style.width = addNoteBoxRef.current.clientWidth - pl - pr + 'px';

        // Copy text properties.
        _buffer.style.font = cs.font;
        _buffer.style.letterSpacing = cs.letterSpacing;
        _buffer.style.whiteSpace = cs.whiteSpace;
        _buffer.style.wordBreak = cs.wordBreak;
        _buffer.style.wordSpacing = cs.wordSpacing;
        _buffer.style.wordWrap = cs.wordWrap;

        // Copy value.
        _buffer.value = addNoteBoxRef.current.value;

        var result = Math.floor(_buffer.scrollHeight / lh);
        console.log(result);

        if (result >= 3) result = 3;
        if (result <= 0) result = 1;

        return result;
    }, [text]);

    const handleChange = e => {
        const newText = addNoteBoxRef.current.textContent

        
        // setText(e.target.value);

        const mentionIndex = newText.lastIndexOf('@');
        if(mentionIndex !== -1){
         const {top, left} = getCaretCoordinates(addNoteBoxRef.current, mentionIndex)
         console.log(top,left,mentionIndex)
        }
    };

    const getCaretCoordinates = (element, position) => {
        const range = document.createRange();
        const sel = window.getSelection();

        let currentNode = element.firstChild;
        let currentOffset = 0;
        while (currentNode && currentOffset + currentNode.length < position) {
          currentOffset += currentNode.length;
          currentNode = currentNode.nextSibling;
        }

        if (currentNode) {
            range.setStart(currentNode, position - currentOffset);
          } else {
            range.setStart(element, 0);
          }

        // range.setStart(element, position);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
        const rect = range.getClientRects()[0];
        return { top: rect.top, left: rect.left };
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
            <div
                contentEditable
                ref={addNoteBoxRef}
                className={styles.NoteInput}
                // value={text}
                onInput={handleChange}
            />
            {/* <textarea
                ref={addNoteBoxRef}
                className={styles.NoteInput}
                value={text}
                onChange={handleChange}
                rows={`${lineCount ? lineCount : 1}`}
                cols="50"
            /> */}
            {/* <TriggerMention
                // isSavePossible={isSave}
                value={text}
                setValue={setText}
                placeholder={'Add note...'}
                limit={500}
                classList={{
                    root: styles.NoteInput,
                    input: 'ReplyInput',
                    display: 'ReplyInputDisplay',
                }}
                isAutoSize={false}
                nameList={mentionList}
                setNameList={setMentionList}
                mentions={[]}
            /> */}

            <Edit2 />
        </div>
    );
};

export default AddNoteBox;
