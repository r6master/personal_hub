import React from 'react';
import { Checkbox, FormControlLabel } from '@mui/material';
import ReportExport from '../Report/ReportExport';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import { useSelector } from 'react-redux';
import ModalPopup from '../../Common/Modal/ModalPopup';
import '../Style/Space.css';

const ExportReportModal = props => {
    const { isOpen, handleClose, spaceInfo, attendees, contents } = props;
    const currentUser = useSelector(state => state.current_user.data);
    const notes = useSelector(state => state.space.notes.data);
    const [checkedNotes, setCheckedNotes] = React.useState([]);
    const [message, setMessage] = React.useState(null);
    const [isReport, setIsReport] = React.useState(false);
    const [isAllSelected, setIsAllSelected] = React.useState(false);
    const [exportOptions, setExportOptions] = React.useState({
        'createTime': true,
        'attendees': true,
        'contents': true,
    })

    React.useEffect(() => {
        //모든 노트 출력 체크
        selectDeselectAll(true);
    }, [notes]);

    React.useEffect(() => {
        // 전체 체크 되어있는지 확인
        if (checkIsAllSelected()) {
            setIsAllSelected(true);
        } else {
            setIsAllSelected(false);
        }
    }, [checkedNotes]);

    const selectDeselectAll = (isSelectAll) => {
        let allNotes = [];
        //모든 노트 출력 체크
        if (isSelectAll) {
            notes.forEach(note => {
                allNotes.push(note.id);
            });
        }

        setCheckedNotes(allNotes)
    }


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
        const noteID = event.target.value;

        //노트 체크 반영
        if (checkedNotes.includes(noteID)) {
            setCheckedNotes(checkedNotes.filter(note => note !== noteID));
        } else {
            setCheckedNotes([...checkedNotes, noteID]);
        }
    };

    const handleOptionCheck = event => {
        setExportOptions({
            ...exportOptions,
            [event.target.value]: event.target.checked,
        });
    };

    const handleAllSelect = () => {
        selectDeselectAll(!isAllSelected);
    }

    const handleReport = () => {
        if(checkedNotes.length === 0) {
            setMessage('Please select notes to export');
        } else {
            setIsReport(true);
            handleClose();
            setIsReport(false);
        }
    }

    const renderBody = (
        <div className="DetailBody">
            <label className='SemiTitle'>Export Options</label>
            <div className="ExportInfo">
                <FormControlLabel control={<Checkbox value={'createTime'} size="small" checked={exportOptions['createTime']}
                                            onChange={handleOptionCheck}/>} label="Space Created" />
                <FormControlLabel control={<Checkbox value={'attendees'} size="small" checked={exportOptions['attendees']}
                                            onChange={handleOptionCheck}/>} label="Attendees" />
                <FormControlLabel control={<Checkbox value={'contents'} size="small" checked={exportOptions['contents']}
                                            onChange={handleOptionCheck}/>} label="Contents" />
            </div>
            <div className="ExportNote">
                <div className='AlignBothEnd'>
                    <label className='SemiTitle'>Notes</label>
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
                <ul className='NonShowingULBullet'>
                    {notes.map(note => {
                        return (
                            <li key={note.id}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            value={note.id}
                                            size="small"
                                            checked={checkedNotes.indexOf(note.id) !== -1 ? true : false}
                                            onChange={handleNoteCheck}
                                        />
                                    }
                                    label={note.title ? note.title : note.description.substring(0,10)}
                                />
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );

    const renderFooter = (
        <ReportExport
                exportOptions={exportOptions}
                spaceInfo={spaceInfo}
                contents={contents}
                userInfo={attendees}
                creator={currentUser}
                exportingNotes={notes.filter(note => checkedNotes.includes(note.id))}
        />
    );


    return (
        <>
            <ModalPopup
                isOpen={isOpen}
                title={'Export Report'}
                body={renderBody}
                footer={renderFooter}
                handleMessage={message}
                onClose={handleClose}
            />
            <ReportExport
                exportOptions={exportOptions}
                spaceInfo={spaceInfo}
                contents={contents}
                userInfo={attendees}
                creator={currentUser}
                exportingNotes={notes.filter(note => checkedNotes.includes(note.id))}
            />
        </>
    );
};

export default ExportReportModal;
