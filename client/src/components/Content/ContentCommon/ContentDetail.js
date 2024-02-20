import * as React from 'react';
import { createContent, updateContent, getContentGroups } from '../../../actions/db';
import { Button } from '@mui/material';
import Plus from '../../Common/Icon/Plus';
import ModalPopup from '../../Common/Modal/ModalPopup';
import UserAvatar from '../../Common/ETC/UserAvatar';
import ContentIcon from '../../Common/ETC/ContentIcon';
import CrossSmall from '../../Common/Icon/CrossSmall';
import EmptyImage from '../../Common/Icon/EmptyImage.svg';
import UploadFileIcon from '../../Common/Icon/UploadFileIcon';
import { createTreeNodes } from '../../../utils/createTreeNodes';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { contentValidation, createThumbnailFromPdf, createThumbnailFromVideo, createThumbnailFromImage } from './ContentHelper'
import { makePrivacyLevelItems } from '../../../utils/filter';
import { formatDiskSize } from '../../../utils/numberFormatter';
import { formatLocaleTimeFromTimezone } from '../../../utils/formatTime';
import moment from 'moment';
import * as commonTypes from '../typeNew';
import '../../../zinnoSPACE.css';
import './ContentCommon.css';


const MAX_FILE_SIZE = 1024*1024*1024;   //1G

const ContentDetail = props => {
    const { content, userPrivacyLevels, userAssignedGroups, isOpen, isOwner, handleClose, setIsRefresh} = props;

    const [isCreateNew, setIsCreateNew] = React.useState(false);
    const [isEditMode, setIsEditMode] = React.useState(false);
    const [privacyLevels, setPrivacyLevels] = React.useState([]);
    const [privacyLevel, setPrivacyLevel] = React.useState();
    const [message, setMessage] = React.useState(null);
    const [groupsTreeData, setGroupsTreeData] = React.useState([]);
    const [selectedGroups, setSelectedGroups] = React.useState([]);
    const [originalGroups, setOriginalGroups] = React.useState([]);
    const [chapterFile, setChapterFile] = React.useState(null);
    const [chapter, setChapter] = React.useState(null);

    //컨텐트 정보를 수정하기 위한 로컬 변수화
    const [tmpContent, setTmpContent] = React.useState(content);

    React.useEffect(() => {
        if(!userPrivacyLevels) return;

        //privacy level 콤보 데이터 생성
        const { levels, defaultLevel } = makePrivacyLevelItems(userPrivacyLevels);
        setPrivacyLevels(levels);
        let currentLevel;

        //신규 스페이스 생성모드인지 체크
        if(isOwner && !tmpContent.id) {
            setIsCreateNew(true);
            setIsEditMode(true);

            currentLevel = defaultLevel;

            //디폴트 privacy level 설정
            setTmpContent({
                ...tmpContent,
                privacy_level: currentLevel.name
            });
        } else {
            const result = levels.filter(level=>level.name === content.privacy_level.toLowerCase());
            if(result.length > 0) {
                currentLevel = result[0];
            }
        }
        setPrivacyLevel(currentLevel);
    }, []);

    React.useEffect(() => {
        //수정모드에서 GROUP privacy level일 경우 표시
        if(!isEditMode || tmpContent.privacy_level?.toUpperCase() !== 'GROUP') return;

        if(userAssignedGroups.length > 0 && groupsTreeData.length === 0) {
            const result = createTreeNodes(userAssignedGroups, null);
            setGroupsTreeData(result);
        }

        async function fetchGroupData() {
            //선택된 그룹 목록 가져오기
            const result = await getContentGroups(tmpContent.id);
            if(result.success) {
                setSelectedGroups(result.groupIDs);
                setOriginalGroups(result.groupIDs);
            }    
        }
        fetchGroupData();
    }, [isEditMode, tmpContent.privacy_level]); 

    const handleEditMode = () => {
        //캔슬모드이면 데이터 되돌리기
        if(isEditMode) {
            setTmpContent(content);

            setMessage(null);
        }

        //수정모드 토글
        setIsEditMode(!isEditMode);
    };

    const handleChangeSelectTreeItem = groupIds => {
        let result = [];
        for (let value of groupIds) {
            let data = userAssignedGroups.find(element => element.id === value);
            if (data) result.push(value);
        }
        setSelectedGroups(result);
    };

    const handleSave = async() => {
        //필수요소 점검
        const {isVaild, validMessage} = contentValidation({...tmpContent, groups: selectedGroups});

        if(isVaild) {
            //변경값이 있는지 점검
            if(JSON.stringify({...content, groups: originalGroups}) === JSON.stringify({...tmpContent, groups: selectedGroups})) {
                setMessage('No changes to save.');
                return;
            }

            //상태 원래대로
            setMessage(null);
            let request;

            if(isCreateNew) {
                //신규 생성
                request = await createContent({...tmpContent, groups: selectedGroups});
            } else {
                //저장
                request = await updateContent({...tmpContent, groups: selectedGroups});
            }

            if(request.success) {
                //새로고침 활성화
                setIsRefresh(true);
                
                //팝업 종료
                handleClose();
            } else {
                //에러메시지 표시
                setMessage(request.message);
            }
        } else {
            setMessage(validMessage);
        }
    };

    const handleChangeTitle = event => {
        setTmpContent({
            ...tmpContent, 
            title: event.target.value
        });
    };

    const handleChangeDesc = event => {
        setTmpContent({
            ...tmpContent, 
            description: event.target.value
        });
    };

    const handleChangePrivacyLevel = event => {
        const selectedLevel = privacyLevels.filter(level=>level.name === event.name.toLowerCase());
        if(selectedLevel.length > 0) {
            //디스플레이용 그룹 변경
            setPrivacyLevel(selectedLevel[0]);

            //상태값 변경
            setTmpContent({
                ...tmpContent, 
                privacy_level: selectedLevel[0].name
            });
        }
    };

    const handleChangeContentType = event => {
        setTmpContent({
            ...tmpContent, 
            type: event.type
        });
    };

    const handleResetFile = event => {
        setTmpContent({
            ...tmpContent, 
            title: '',
            size: null,
            thumbnail: null,
            file: null, 
            file_name: null,
        });
    };

    const getAcceptedFileTypes = () => {
        switch (tmpContent.type) {
            case 'model':
                return '.zip';
            case 'video':
                return '.avi, .mp4, .mov';
            case 'audio':
                return '.wav, .mp3';
            case 'image':
                return '.png, .jpg';
            case 'pdf':
                return '.pdf';
            default:
                return '.zip';
        }
    };

    const handleFileClick = () => {
        document.getElementById('input-file').click();
    };

    const handleChangeFile = async event => {
        const sourceFile = event.target.files[0];
        const title = sourceFile.name.normalize('NFC');

        if (sourceFile.size > MAX_FILE_SIZE) {
            setMessage(`File upload limit exceeded. You can upload up to ${formatDiskSize(MAX_FILE_SIZE, 1)}.`);
            event.target.value = ''
            return;
        }

        let thumbnail = null;
        if (sourceFile.type === 'application/pdf') {
            const pdfUrl = URL.createObjectURL(sourceFile);
            thumbnail = await createThumbnailFromPdf(pdfUrl);
        } else if (sourceFile.type.includes('video')) {
            thumbnail = await createThumbnailFromVideo(sourceFile);
        } else {
            thumbnail = await createThumbnailFromImage(sourceFile);
        }

        //파일정보 저장
        const contentBlob = await fetch(sourceFile).then(response => response.blob());

        setTmpContent({
            ...tmpContent,
            title,
            size: sourceFile.size,
            thumbnail,
            file: contentBlob,
            file_name: title
        })
    };

    const handleParseChapterFile = async event => {
        try {
            if (tmpContent.type !== 'video') {
                setMessage('There is no video file.')
                return;
            }

            if (
                !event.target.files[0].type.includes('json') &&
                !event.target.files[0].type.includes('text/plain')
            ) {
                setMessage("The file is in the wrong format.")
                return;
            }

            let data = await event.target.files[0].text();
            const chapters = JSON.parse(data).chapters;
            let tmp = event.target.files[0];
            setChapterFile({ name: tmp.name.normalize('NFC'), size: tmp.size });
            if (chapters) {             
                for (let i = 0; i < chapters.length; i++) {
                    if (
                        !chapters[i].timestamp ||
                        !moment(chapters[i].timestamp, 'HH:mm:ss', true).isValid()
                    ) {
                        setMessage('There is no timestamp value')
                        return;
                    }

                    if (
                        chapters[i].info &&
                        chapters[i].info.keywords &&
                        chapters[i].info.keywords.length > 0
                    ) {
                        for (let item of chapters[i].info.keywords) {
                            if (typeof item !== 'string') {
                                setMessage('Keyword is not a string')
                                return;
                            }
                        }
                    }
                }
            }
        } catch (error) {
            setMessage('Failed to parse the file.');
        }
    };
    
    const renderChapterButton = () => {
        return (
            <div className="AddInformationFileLayout BoxStyle">
                <label htmlFor="input-file">
                    <UploadFileIcon size="24" />
                    {chapter ? 'Remove Chapter Information' : 'Add Chapter Information'}
                </label>
                <input
                    type="file"
                    id="input-file"
                    style={{ display: 'none' }}
                    accept={'.txt, .json'}
                    onChange={(e) => {
                        handleParseChapterFile(e);
                    }}
                />
            </div>
        )
    };

    const renderBody = (
        <div className="DetailBody">
            <div className="FileBlock">
                <label className='TextBoldDark'>File (*)</label>
                <div className='FileSelectBlock'>
                    <BaseSelectBox
                        title="Type"
                        item={commonTypes.CONTENT_TYPE}
                        value={tmpContent.type ? commonTypes.CONTENT_TYPE.find(el => el.type === tmpContent.type) : null}
                        onChange={handleChangeContentType}
                        isHideAll={true}
                        disabled={!isEditMode}
                    />
                    {tmpContent.type && (
                        <>
                            <input
                                id="input-file"
                                accept={getAcceptedFileTypes()}
                                style={{ display: 'none' }}
                                type="file"
                                onChange={handleChangeFile}
                            />
                            <Button className="SelectFileButton" variant="outlined" component="span"
                                onClick={handleFileClick}>
                                <Plus size={16} color={'#3E7BFA'} />
                                <span>Select File</span>
                            </Button>
                        </>
                    )}
                </div>
                {tmpContent.file && (
                    <div className="FileInfo">
                        <div className="FileIcon">
                            <ContentIcon type={tmpContent.type} size={24} />
                        </div>

                        <span className="FileName Body1">{tmpContent.file_name}</span>
                        <span className="Caption1 FileSize">{formatDiskSize(tmpContent.size, 2)}</span>
                        <div className="RemoveFileButton" onClick={handleResetFile}>
                            <CrossSmall size={24} color={'#B2B2B2'} />
                        </div>
                    </div>)}
                {tmpContent.type === 'video' && renderChapterButton}
            </div>
            <div className="TextBlock">
                <input
                    disabled={!isEditMode}
                    onChange={handleChangeTitle}
                    value={tmpContent.title}
                    placeholder='Title (*)'
                ></input>
                <input
                    className='Description'
                    disabled={!isEditMode}
                    onChange={handleChangeDesc}
                    value={tmpContent.description}
                    placeholder='Description'
                ></input>
            </div>
            <div className="PrivacyLevelBlock">
                <div>
                    <div>
                        <label className='TextBoldDark'>Privacy Level</label>
                        <BaseSelectBox
                            disabled={!isEditMode}
                            title="Privacy level"
                            item={privacyLevels}
                            onChange={handleChangePrivacyLevel}
                            value={privacyLevel}
                            isHideAll={true}
                        />
                    </div>
                    {isEditMode ? (
                        <div className="PrivacyLevelEditBlock">
                            <label>{privacyLevel?.description}</label>
                            {isEditMode && tmpContent.privacy_level?.toUpperCase() === 'GROUP' ? (
                                <div className="GroupBlock">
                                    <div className="TreeConatiner">
                                        <TreeCheckBox
                                            data={groupsTreeData}
                                            onChange={handleChangeSelectTreeItem}
                                            isCheckSiblingMode={true}
                                            checkedGroup={selectedGroups}
                                        />
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </div>
            </div>
            <div className="EtcBlock">
                <div>
                    <label className='TextBoldDark'>Created</label>
                    <label>{formatLocaleTimeFromTimezone(tmpContent.time_created, 'n/a')}</label>
                </div>
                <div>
                    <label className='TextBoldDark'>Last Modified</label>
                    <label>{formatLocaleTimeFromTimezone(tmpContent.time_updated, 'not updated yet')}</label>
                </div>
            </div>
            <div className="UserBlock">
                <div>
                    <label className='TextBoldDark'>Owner</label>
                    <UserAvatar user={{first_name: tmpContent.first_name, last_name: tmpContent.last_name, thumbnail_url: tmpContent.thumbnail_url}} size={40} />
                </div>
            </div>
            <div className='ThumbnailBlock'>
                <label className='TextBoldDark'>Thumbnail</label>
                <img src={tmpContent.thumbnail ? URL.createObjectURL(tmpContent.thumbnail) : EmptyImage}
                    alt="Thumbnail"
                    className="Thumbnail HalfWidth"
                />
            </div>
        </div>
    );

    const renderFooter = (
        <div className="DetailFooter">
            {isOwner && !isCreateNew ? (
                <button 
                    className="colorOutlinedButton"
                    onClick={handleEditMode}
                >Edit</button>
                ) : null}
            {isEditMode ? (
                <button 
                    className="colorFilledButton"
                    onClick={handleSave}
                >{isCreateNew ? 'Create' : 'Save'}</button>
                ) : null}
        </div>
    );

    return (
        <ModalPopup
            isOpen={isOpen}
            title={isCreateNew ? 'Create Content' : isEditMode ? 'Edit Content' : 'Content Information'}
            body={renderBody}
            footer={renderFooter}
            message={message}
            handleClose={handleClose}
        />
    );
};

export default ContentDetail;
