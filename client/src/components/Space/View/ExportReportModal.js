import React from 'react';
import BaseFrameModal from './SpaceModalFrame';
import { Checkbox, FormControlLabel } from '@mui/material';
import ReportExport from '../Report/ReportExport';
import { useSelector } from 'react-redux';
import styles from '../Style/Space.module.css';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';

const ExportReportModal = ({ isOpen, onClose }) => {
    const contents = useSelector(state => state.space.contents);
    const spaceInfo = useSelector(state => state.space.info);
    const userInfo = useSelector(state => state.space.attendees);
    const currentUser = useSelector(state => state.current_user.data);
    const notes = useSelector(state => state.space.notes.data);

    const [checkedNotes, setCheckedNotes] = React.useState({});
    const [isAllSelected, setIsAllSelected] = React.useState(false);
    const [exportingNotes, setExportingNote] = React.useState([]);
    const [exportOptions, setExportOptions] = React.useState({
        'createTime':true,
        'attendees':true,
        'contents':true,
    })
    React.useEffect(() => {
        if (notes?.length > 0) {
            // default: check all notes
            notes.forEach(note => {
                setCheckedNotes(prevState => {
                    return {
                        ...prevState,
                        [note.id]: true,
                    };
                });
            });
        }
    }, []);

    React.useEffect(() => {
        // 선택된 note정보 filter
        filterNotes();

        // 전체 체크 되어있는지 확인
        if (checkIsAllSelected()) {
            setIsAllSelected(true);
        } else {
            setIsAllSelected(false);
        }
    }, [checkedNotes]);

    const filterNotes = () => {
        const tempNotes = [];

        Object.keys(checkedNotes).forEach(noteId => {
            if (checkedNotes[noteId] === true) {
                const noteData = notes.find(note => {
                    return note.id === noteId;
                });

                if (noteData) {
                    tempNotes.push(noteData);
                }
            }
        });

        setExportingNote(tempNotes);
    };

    const checkIsAllSelected = () => {
        // check 안된 체크박스가 하나라도 있으면 false
        const isUnCheckedNote = Object.values(checkedNotes).find(isChecked => {
            return isChecked === false;
        });

        if (isUnCheckedNote === undefined) {
            return true;
        } else {
            return false;
        }
    };

    const handleNoteCheck = event => {
        console.log(exportOptions)
        setCheckedNotes({
            ...checkedNotes,
            [event.target.value]: event.target.checked,
        });
    };

    const handleOptionCheck = event => {
        setExportOptions({
            ...exportOptions,
            [event.target.value]: event.target.checked,
        });
    };

    const handleReportExport = () => {
        console.log('ssss');
    };

    const handleAllSelect = () => {
        let tempCheckedNotes 
        Object.keys(checkedNotes).forEach(noteId => {
            tempCheckedNotes = {
                ...tempCheckedNotes,
                [noteId]: isAllSelected ? false : true
            }

            setCheckedNotes(tempCheckedNotes);
              
        });
    }

    const content = (
        <div className={styles.ReportExportModalContent}>
            <div className={styles.ReportOptions}>
                <FormControlLabel control={<Checkbox value={'createTime'} size="small" checked={exportOptions['createTime']}
                                            onChange={handleOptionCheck}/>} label="Space Created" />
                <FormControlLabel control={<Checkbox value={'attendees'} size="small" checked={exportOptions['attendees']}
                                            onChange={handleOptionCheck}/>} label="Attendees" />
                <FormControlLabel control={<Checkbox value={'contents'} size="small" checked={exportOptions['contents']}
                                            onChange={handleOptionCheck}/>} label="Contents" />
            </div>
            <div className="NotesSelectBox">
                <div className={styles.NotesSelectBoxHeader}>
                    <span className="Label_L4">Notes</span>
                    <ButtonBaseFrame
                        title={isAllSelected ? 'Deselect All' : 'Select All'}
                        isOutlined={true}
                        isLoading={false}
                        onClick={handleAllSelect}
                        baseColor="#3E7BFA"
                        height="30px"
                        fontSize="0.8rem"
                    />
                </div>
                <ul className={styles.NoteList}>
                    {notes?.map(note => {
                        console.log(note.id)
                        return (
                            <li key={note.id}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            value={note.id}
                                            size="small"
                                            checked={checkedNotes[note.id]}
                                            onChange={handleNoteCheck}
                                        />
                                    }
                                    label={note.title}
                                />
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );

    const action = (
        // <button>
            <ReportExport
                exportOptions={{ createTime: exportOptions['createTime'], attendees: exportOptions['attendees'], contents: exportOptions['contents'] }}
                spaceInfo={spaceInfo}
                contents={contents}
                userInfo={userInfo}
                creator={currentUser}
                exportingNotes={exportingNotes}
                onReportExport={handleReportExport}
            />
        // </button>
    );

    return (
        <>
            <BaseFrameModal
                title={'Export Report'}
                isOpen={isOpen}
                isRightClose={true}
                onClick={onClose}
                // isHeader={isInviteModalOpen ? false : true}
                contents={content}
                action={action}
                width={'400px'}
                height={'400px'}
            />
        </>
    );
};

export default ExportReportModal;
