import * as React from 'react';
import { useHistory } from 'react-router-dom';
import { createContent, updateContent, getContentGroups } from '../../../actions/db';
import ModalPopup from '../../Common/Modal/ModalPopup';
import UserAvatar from '../../Common/ETC/UserAvatar';
import ContentIcon from '../../Common/ETC/ContentIcon';
import CrossSmall from '../../Common/Icon/CrossSmall';
import UploadFileIcon from '../../Common/Icon/UploadFileIcon';
import { createTreeNodes } from '../../../utils/createTreeNodes';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { contentValidation } from './ContentHelper'
import { makePrivacyLevelItems } from '../../../utils/filter';
import { formatDiskSize } from '../../../utils/numberFormatter';
import { formatLocaleTimeFromTimezone } from '../../../utils/formatTime';
import moment from 'moment';
import * as commonTypes from '../typeNew';
import './ContentCommon.css';

const ContentDetail = props => {
    const { content, userPrivacyLevels, userAssignedGroups, isOpen, isOwner, isDisableJoin, handleClose, setIsRefresh} = props;
    
    const history = useHistory();

    const [isCreateNew, setIsCreateNew] = React.useState(false);
    const [isEditMode, setIsEditMode] = React.useState(false);
    const [privacyLevels, setPrivacyLevels] = React.useState([]);
    const [privacyLevel, setPrivacyLevel] = React.useState();
    const [message, setMessage] = React.useState(null);
    const [groupsTreeData, setGroupsTreeData] = React.useState([]);
    const [selectedGroups, setSelectedGroups] = React.useState([]);
    const [originalGroups, setOriginalGroups] = React.useState([]);
    const [file, setFile] = React.useState(null);
    const [chapterFile, setChapterFile] = React.useState(null);
    const [chapter, setChapter] = React.useState(null);

    //스페이스 정보를 수정하기 위한 로컬 변수화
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
            setIsEditMode(false);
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

                if(isCreateNew) {
                    //새로 생성된 스페이스로 이동
                    handleJoin(request.contentID);
                }
            } else {
                //에러메시지 표시
            }
        } else {
            setMessage(validMessage);
        }
    };

    const handleJoin = (contentID) => {
        if(!contentID) return;

        history.push({
            pathname: `/content/view`,
            search: `?content_id=${contentID}`,
        });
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
            type: event.target.value
        });
    };

    const handleResetFile = event => {
        setFile(null);
    };


    const handleParseChapterFile = async event => {
        try {
            if (!file && tmpContent.type !== 'video') {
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
        <div className="ContentDetailBody">
            <div className="TypeBlock">
                <label>File (*)</label>
                <BaseSelectBox
                    title="Type"
                    item={commonTypes.CONTENT_TYPE}
                    value={tmpContent.type ? commonTypes.CONTENT_TYPE.find(el => el.type === tmpContent.type) : null}
                    onChange={handleChangeContentType}
                    isHideAll={true}
                    disabled={!isEditMode}
                />
                {file && (
                    <div className="FileInfo">
                        <div className="FileIcon">
                            <ContentIcon type={tmpContent.type} size={24} />
                        </div>

                        <span className="FileName Body1">{file}</span>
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
                    disabled={!isEditMode}
                    onChange={handleChangeDesc}
                    value={tmpContent.description}
                    placeholder='Description'
                ></input>
            </div>
            <div className="EtcBlock">
                <div>
                    <label>Privacy Level</label>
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
                <div>
                    <label>Created</label>
                    <label>{formatLocaleTimeFromTimezone(tmpContent.time_created)}</label>
                </div>
                <div>
                    <label>Last Modified</label>
                    <label>{formatLocaleTimeFromTimezone(tmpContent.time_modified, 'not updated yet')}</label>
                </div>
            </div>
            <div className="UserBlock">
                <div>
                    <label>Owner</label>
                    <UserAvatar user={tmpContent.creator} size={40} />
                </div>
            </div>
        </div>
    );

    const renderFooter = (
        <div className="ContentDetailFooter">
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
            {!isEditMode && !isDisableJoin ? (
                <button 
                    className="colorFilledButton"
                    onClick={() => handleJoin(tmpContent.id)}
                >Join</button>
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
