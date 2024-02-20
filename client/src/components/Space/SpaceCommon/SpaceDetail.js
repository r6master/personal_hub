import * as React from 'react';
import { useHistory } from 'react-router-dom';
import { createSpace, updateSpace, getSpaceGroups } from '../../../actions/db';
import ModalPopup from '../../Common/Modal/ModalPopup';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import { createTreeNodes } from '../../../utils/createTreeNodes';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { spaceValidation } from './SpaceHelper';
import { makePrivacyLevelItems } from '../../../utils/filter';
import { formatLocaleTimeFromTimezone } from '../../../utils/formatTime';
import './SpaceCommon.css';
import { useSelector } from 'react-redux';

const SpaceDetail = props => {
    const {
        space,
        userPrivacyLevels,
        userAssignedGroups,
        isOpen,
        isOwner,
        isDisableJoin,
        handleClose,
        setIsRefresh,
    } = props;

    const history = useHistory();
    const currentUser = useSelector(state => state.current_user.data);

    const [isCreateNew, setIsCreateNew] = React.useState(false);
    const [isEditMode, setIsEditMode] = React.useState(false);
    const [privacyLevels, setPrivacyLevels] = React.useState([]);
    const [privacyLevel, setPrivacyLevel] = React.useState();
    const [message, setMessage] = React.useState(null);
    const [groupsTreeData, setGroupsTreeData] = React.useState([]);
    const [selectedGroups, setSelectedGroups] = React.useState([]);
    const [originalGroups, setOriginalGroups] = React.useState([]);

    //스페이스 정보를 수정하기 위한 로컬 변수화
    const [tmpSpace, setTmpSpace] = React.useState(space);

    React.useEffect(() => {
        if (!userPrivacyLevels) return;

        //privacy level 콤보 데이터 생성
        const { levels, defaultLevel } = makePrivacyLevelItems(userPrivacyLevels);
        setPrivacyLevels(levels);
        let currentLevel;

        //신규 스페이스 생성모드인지 체크
        if (isOwner && !tmpSpace.id) {
            setIsCreateNew(true);
            setIsEditMode(true);

            currentLevel = defaultLevel;

            //디폴트 privacy level, title 설정
            setTmpSpace({
                ...tmpSpace,
                privacy_level: currentLevel.name,
                title: `${currentUser.first_name} ${
                    currentUser.last_name
                }'s space ${new Date().toLocaleString()}`,
            });
        } else {
            const result = levels.filter(level => level.name === space.privacy_level.toLowerCase());
            if (result.length > 0) {
                currentLevel = result[0];
            }
        }
        setPrivacyLevel(currentLevel);
    }, []);

    React.useEffect(() => {
        //수정모드에서 GROUP privacy level일 경우 표시
        if (!isEditMode || tmpSpace.privacy_level?.toUpperCase() !== 'GROUP') return;

        if (userAssignedGroups.length > 0 && groupsTreeData.length === 0) {
            const result = createTreeNodes(userAssignedGroups, null);
            setGroupsTreeData(result);
        }

        async function fetchGroupData() {
            //선택된 그룹 목록 가져오기
            const result = await getSpaceGroups(tmpSpace.id);
            if (result.success) {
                setSelectedGroups(result.groupIDs);
                setOriginalGroups(result.groupIDs);
            }
        }
        fetchGroupData();
    }, [isEditMode, tmpSpace.privacy_level]);

    const handleEditMode = () => {
        //캔슬모드이면 데이터 되돌리기
        if (isEditMode) {
            setTmpSpace(space);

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

    const handleSave = async () => {
        //필수요소 점검
        const { isVaild, validMessage } = spaceValidation({ ...tmpSpace, groups: selectedGroups });

        if (isVaild) {
            //변경값이 있는지 점검
            if (
                JSON.stringify({ ...space, groups: originalGroups }) ===
                JSON.stringify({ ...tmpSpace, groups: selectedGroups })
            ) {
                setMessage('No changes to save.');
                return;
            }

            //상태 원래대로
            setIsEditMode(false);
            setMessage(null);
            let request;

            if (isCreateNew) {
                //신규 생성
                request = await createSpace({ ...tmpSpace, groups: selectedGroups });
            } else {
                //저장
                request = await updateSpace({ ...tmpSpace, groups: selectedGroups });
            }

            if (request.success) {
                //새로고침 활성화
                setIsRefresh(true);

                //팝업 종료
                handleClose();

                if (isCreateNew) {
                    //새로 생성된 스페이스로 이동
                    handleJoin(request.spaceID);
                }
            } else {
                //에러메시지 표시
            }
        } else {
            setMessage(validMessage);
        }
    };

    const handleJoin = spaceID => {
        if (!spaceID) return;

        history.push({
            pathname: `/space/view`,
            search: `?space_id=${spaceID}`,
        });
    };

    const handleChangeTitle = event => {
        setTmpSpace({
            ...tmpSpace,
            title: event.target.value,
        });
    };

    const handleChangeDesc = event => {
        setTmpSpace({
            ...tmpSpace,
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
            setTmpSpace({
                ...tmpSpace,
                privacy_level: selectedLevel[0].name,
            });
        }
    };

    const renderBody = (
        <div className="SpaceDetailBody">
            <div className="TextBlock">
                <input
                    className="SpaceDetailInput"
                    disabled={!isEditMode}
                    onChange={handleChangeTitle}
                    value={tmpSpace.title}
                    placeholder="Title (*)"
                ></input>
                <input
                    className="SpaceDetailInput"
                    disabled={!isEditMode}
                    onChange={handleChangeDesc}
                    value={tmpSpace.description}
                    placeholder="Description"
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
                        {isEditMode && tmpSpace.privacy_level?.toUpperCase() === 'GROUP' ? (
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
               {!isCreateNew && <>
               <div>
                    <label>Created</label>
                    <label>{formatLocaleTimeFromTimezone(tmpSpace.time_created)}</label>
                </div>
                <div>
                    <label>Last Modified</label>
                    <label>
                        {formatLocaleTimeFromTimezone(tmpSpace.time_modified, 'not updated yet')}
                    </label>
                </div></>}
            </div>
            {!isCreateNew &&<div className="UserBlock">
                <div>
                    <label>Owner</label>
                    <UserAvatar user={tmpSpace.creator} size={40} />
                </div>
                <div>
                    <label>Participants</label>
                    <div>
                        {space.users && (
                            <UserAvatarGroup users={tmpSpace.users} size={40} maxCnt={5} />
                        )}
                    </div>
                </div>
            </div>}
        </div>
    );

    const renderFooter = (
        <div className="SpaceDetailFooter">
            {isOwner && !isCreateNew ? (
                <button className="colorOutlinedButton" onClick={handleEditMode}>
                    Edit
                </button>
            ) : null}
            {isEditMode ? (
                <button className="colorFilledButton" onClick={handleSave}>
                    {isCreateNew ? 'Create' : 'Save'}
                </button>
            ) : null}
            {!isEditMode && !isDisableJoin ? (
                <button className="colorFilledButton" onClick={() => handleJoin(tmpSpace.id)}>
                    Join
                </button>
            ) : null}
        </div>
    );

    return (
        <ModalPopup
            isOpen={isOpen}
            title={isCreateNew ? 'Create Space' : isEditMode ? 'Edit Space' : 'Space Information'}
            body={renderBody}
            footer={renderFooter}
            message={message}
            handleClose={handleClose}
        />
    );
};

export default SpaceDetail;
