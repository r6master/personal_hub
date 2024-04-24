import * as React from 'react';
import { useSelector } from 'react-redux';
import { createContent, updateContent, getContentGroups, deAddDocument } from '../../../actions/db';
import { Button } from '@mui/material';
import Plus from '../../Common/Icon/Plus';
import PrivacyLevelSelector from '../../Common/SelectBox/PrivacyLevel';
import ModalPopup from '../../Common/Modal/ModalPopup';
import UserAvatar from '../../Common/Info/UserAvatar';
import CrossSmall from '../../Common/Icon/CrossSmall';
import FileInfo from '../../Common/Info/FileInfo';
import Thumbnail from '../../Common/ETC/Thumbnail';
import UploadFileIcon from '../../Common/Icon/UploadFileIcon';
import { createTreeNodes } from '../../../utils/createTreeNodes';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import {
    contentValidation,
    createThumbnailFromPdf,
    createThumbnailFromVideo,
    createThumbnailFromImage,
} from './ContentHelper';
import { makePrivacyLevelItems } from '../../../utils/filter';
import { formatDiskSize } from '../../../utils/numberFormatter';
import { formatLocaleTimeFromTimezone } from '../../../utils/formatTime';
import moment from 'moment';
import * as commonTypes from '../type';
import '../../../zinnoSPACE.css';
import './ContentCommon.css';

const MAX_FILE_SIZE = 1024 * 1024 * 1024; //1G

const ContentDetail = props => {
    const {
        content,
        userPrivacyLevels,
        userAssignedGroups,
        isOpen,
        isOwner,
        handleClose,
        handleAutoOpenContent,
        setIsRefresh,
    } = props;

    const currentUser = useSelector(state => state.current_user.data);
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
    const [isProcessing, setIsProcessing] = React.useState(false);
    
    //정보를 수정하기 위한 로컬 변수화
    const [tmpContent, setTmpContent] = React.useState(content);

    React.useEffect(() => {
        if (!userPrivacyLevels) return;

        //privacy level 콤보 데이터 생성
        const { levels, defaultLevel } = makePrivacyLevelItems(userPrivacyLevels);
        setPrivacyLevels(levels);
        let currentLevel;

        const getPrivacyLevelName = () => {
            const result = levels.filter(
                level => level.name === content.privacy_level.toLowerCase(),
            );
            if (result.length > 0) {
                currentLevel = result[0];
            }
        };

        //신규 생성모드인지 체크
        if (isOwner && !tmpContent.id) {
            //생성모드 진입
            setIsCreateNew(true);
            setIsEditMode(true);

            currentLevel = defaultLevel;

            //디폴트 privacy level 설정
            setTmpContent({
                ...tmpContent,
                privacy_level: currentLevel.name,
            });
        } else if (isOwner && tmpContent.id) {
            //수정모드 진입
            setIsEditMode(true);
            getPrivacyLevelName();
        } else {
            //뷰잉 모드 진입
            getPrivacyLevelName();
        }
        setPrivacyLevel(currentLevel);
    }, []);

    React.useEffect(() => {
        //수정모드에서 GROUP privacy level일 경우 표시
        if (!isEditMode || tmpContent.privacy_level?.toUpperCase() !== 'GROUP') return;

        if (userAssignedGroups.length > 0 && groupsTreeData.length === 0) {
            const result = createTreeNodes(userAssignedGroups, null);
            setGroupsTreeData(result);
        }

        async function fetchGroupData() {
            //선택된 그룹 목록 가져오기
            const result = await getContentGroups(tmpContent.id);
            if (result.success) {
                setSelectedGroups(result.groupIDs);
                setOriginalGroups(result.groupIDs);
            }
        }
        fetchGroupData();
    }, [isEditMode, tmpContent.privacy_level]);

    const handleEditMode = () => {
        handleClose()
    };

    const handleChangeSelectTreeItem = groupIds => {
        let result = [];
        for (let value of groupIds) {
            let data = userAssignedGroups.find(element => element.id === value);
            if (data) result.push(value);
        }
        setSelectedGroups(result);
    };

    const handleSave = async () => {
        //필수요소 점검
        const { isVaild, validMessage } = contentValidation({
            ...tmpContent,
            groups: selectedGroups,
        });

        if (isVaild) {
            setIsProcessing(true);

            //변경값이 있는지 점검
            if (
                JSON.stringify({ ...content, groups: originalGroups }) ===
                JSON.stringify({ ...tmpContent, groups: selectedGroups })
            ) {
                setMessage('No changes to save.');
                return;
            }

            //상태 원래대로
            setMessage(null);
            let request;

            if (isCreateNew) {
                //신규 생성
                request = await createContent({ ...tmpContent, groups: selectedGroups }, (progressEvent) => {
                    const progress = parseInt((progressEvent.loaded / progressEvent.total) * 100);
                    setMessage(`Uploading... ${progress}%`);
                });
    
                // digital expert 사용시 벡터화 요청
                if(tmpContent.type === 'pdf' && currentUser.digital_expert.api_address?.includes('rag')) {
                    setMessage(`Vectorzing document for retrieval...`);
                    await deAddDocument(currentUser.digital_expert.api_address, currentUser.company_id, request.contentID);
                }

                setMessage(null);
            } else {
                //저장
                request = await updateContent({ ...tmpContent, groups: selectedGroups });
            }

            setIsProcessing(false);

            if (request.success) {
                //새로고침 활성화
                if(setIsRefresh){
                    setIsRefresh(true);
                }

                //팝업 종료
                handleClose();

                if(handleAutoOpenContent) {
                    //스페이스내 자동 오픈이 필요한 경우
                    handleAutoOpenContent(request.contentID.id);
                }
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
            title: event.target.value,
        });
    };

    const handleChangeDesc = event => {
        setTmpContent({
            ...tmpContent,
            description: event.target.value,
        });
    };

    const handleChangePrivacyLevel = event => {
        const selectedLevel = privacyLevels.filter(
            level => level.name === event.name.toLowerCase(),
        );
        if (selectedLevel.length > 0) {
            //디스플레이용 그룹 변경
            setPrivacyLevel(selectedLevel[0]);

            //상태값 변경
            setTmpContent({
                ...tmpContent,
                privacy_level: selectedLevel[0].name,
            });
        }
    };

    const handleChangeContentType = event => {
        setTmpContent({
            ...tmpContent,
            type: event.type,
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

    const handleChangeFile = async event => {
        const sourceFile = event.target.files[0];
        const title = sourceFile.name.normalize('NFC');

        if (sourceFile.size > MAX_FILE_SIZE) {
            setMessage(
                `File upload limit exceeded. You can upload up to ${formatDiskSize(
                    MAX_FILE_SIZE,
                    1,
                )}.`,
            );
            event.target.value = '';
            return;
        }

        let thumbnail = null;
        if (sourceFile.type === 'application/pdf') {
            thumbnail = await createThumbnailFromPdf(sourceFile);
        } else if (sourceFile.type.includes('video')) {
            thumbnail = await createThumbnailFromVideo(sourceFile);
        } else {
            thumbnail = await createThumbnailFromImage(sourceFile);
        }

        //파일정보 저장
        setTmpContent({
            ...tmpContent,
            title,
            size: sourceFile.size,
            thumbnail,
            file: sourceFile,
            // file: contentBlob,
            file_name: title,
        });
    };

    const handleParseChapterFile = async event => {
        try {
            if (tmpContent.type !== 'video') {
                setMessage('There is no video file.');
                return;
            }

            if (
                !event.target.files[0].type.includes('json') &&
                !event.target.files[0].type.includes('text/plain')
            ) {
                setMessage('The file is in the wrong format.');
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
                        setMessage('There is no timestamp value');
                        return;
                    }

                    if (
                        chapters[i].info &&
                        chapters[i].info.keywords &&
                        chapters[i].info.keywords.length > 0
                    ) {
                        for (let item of chapters[i].info.keywords) {
                            if (typeof item !== 'string') {
                                setMessage('Keyword is not a string');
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
                <label htmlFor="contained-button-file">
                    <UploadFileIcon size="24" />
                    {chapter ? 'Remove Chapter Information' : 'Add Chapter Information'}
                </label>
                <input
                    type="file"
                    id="contained-button-file"
                    style={{ display: 'none' }}
                    accept={'.txt, .json'}
                    onChange={e => {
                        handleParseChapterFile(e);
                    }}
                />
            </div>
        );
    };

    const renderBody = (
        <div className="DetailBody">
            <div className="FileBlock">
                <label className="TextBoldDark">File (*)</label>
                <div className="FileSelectBlock">
                    <BaseSelectBox
                        title="Type"
                        item={commonTypes.CONTENT_TYPE.filter(el => el.type !== 'bundle')}
                        value={
                            tmpContent.type
                                ? commonTypes.CONTENT_TYPE.find(el => el.type === tmpContent.type)
                                : null
                        }
                        onChange={handleChangeContentType}
                        isHideAll={true}
                        disabled={!(isEditMode && isCreateNew)}
                    />
                    {tmpContent.type && (
                        <label htmlFor="contained-button-file" style={{ cursor: 'pointer' }}>
                            <input
                                id="contained-button-file"
                                accept={getAcceptedFileTypes()}
                                style={{ display: 'none' }}
                                type="file"
                                onChange={handleChangeFile}
                                disabled={!(isEditMode && isCreateNew)}
                            />
                            <Button
                                className="SelectFileButton"
                                variant="outlined"
                                component="span"
                            >
                                <Plus
                                    size={16}
                                    color={!(isEditMode && isCreateNew) ? '#AAB2BD' : null}
                                />
                                <span className={!(isEditMode && isCreateNew) ? 'Grey' : null}>
                                    Select File
                                </span>
                            </Button>
                        </label>
                    )}
                </div>
                {tmpContent.file && (
                    <div className="FileRow">
                        <FileInfo
                            type={tmpContent.type}
                            name={tmpContent.file_name}
                            size={tmpContent.size}
                        />
                        <div className="RemoveFileButton" onClick={handleResetFile}>
                            <CrossSmall size={24} color={'#B2B2B2'} />
                        </div>
                    </div>
                )}
                {tmpContent.type === 'video' && renderChapterButton}
            </div>
            <div className="TextBlock">
                <input
                    disabled={!isEditMode}
                    onChange={handleChangeTitle}
                    value={tmpContent.title}
                    placeholder="Title (*)"
                ></input>
                <input
                    className="Description"
                    disabled={!isEditMode}
                    onChange={handleChangeDesc}
                    value={tmpContent.description}
                    placeholder="Description"
                ></input>
            </div>
            <div className="PrivacyLevelBlock">
                <label className="TextBoldDark">Privacy Level</label>
                <PrivacyLevelSelector
                    isEdit={isEditMode}
                    availableLevels={privacyLevels}
                    selectedLevel={privacyLevel}
                    availbleGroups={groupsTreeData}
                    selectedGroups={selectedGroups}
                    onChange={handleChangePrivacyLevel}
                    onCheckTreeItem={handleChangeSelectTreeItem}
                    isCheckSiblingMode={false}
                />
            </div>
            <div className="EtcBlock">
                <div>
                    <label className="TextBoldDark">Created</label>
                    <label>{formatLocaleTimeFromTimezone(tmpContent.time_created, 'n/a')}</label>
                </div>
                <div>
                    <label className="TextBoldDark">Last Modified</label>
                    <label>
                        {formatLocaleTimeFromTimezone(tmpContent.time_updated, 'not updated yet')}
                    </label>
                </div>
            </div>
            <div className="UserBlock">
                <div>
                    <label className="TextBoldDark">Owner</label>
                    <UserAvatar
                        user={{
                            first_name: tmpContent.first_name,
                            last_name: tmpContent.last_name,
                            thumbnail_url: tmpContent.thumbnail_url,
                        }}
                        size={32}
                    />
                </div>
            </div>
            <div className="ThumbnailBlock">
                <label className="TextBoldDark">Thumbnail</label>
                <Thumbnail url={tmpContent.thumbnail_url} blob={tmpContent.thumbnail} />
            </div>
        </div>
    );

    const renderFooter = (
        <div className="DetailFooter">
            {isOwner && !isCreateNew ? (
                <button className="LargeButton White" onClick={handleEditMode}>
                    Cancel
                </button>
            ) : null}
            {isEditMode ? (
                <button className="LargeButton BlueFilled" 
                    disabled={isProcessing}
                    onClick={handleSave}>
                    {isCreateNew ? 'Create' : 'Save'}
                </button>
            ) : null}
        </div>
    );

    return (
        <ModalPopup
            isOpen={isOpen}
            title={
                isCreateNew
                    ? 'New Content'
                    : isEditMode
                    ? 'Update Content'
                    : 'Content Information'
            }
            body={renderBody}
            footer={renderFooter}
            handleMessage={message}
            onClose={handleClose}
        />
    );
};

export default ContentDetail;
