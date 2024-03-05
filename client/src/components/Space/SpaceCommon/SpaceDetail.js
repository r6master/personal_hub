import * as React from 'react';
import { useHistory } from 'react-router-dom';
import { createSpace, updateSpace, getSpaceGroups } from '../../../actions/db';
import ModalPopup from '../../Common/Modal/ModalPopup';
import PrivacyLevelSelector from '../../Common/SelectBox/PrivacyLevel';
import UserAvatar from '../../Common/Info/UserAvatar';
import UserAvatarGroup from '../../Common/Info/UserAvatarGroup';
import { createTreeNodes } from '../../../utils/createTreeNodes';
import { spaceValidation } from './SpaceHelper';
import { makePrivacyLevelItems } from '../../../utils/filter';
import { formatLocaleTimeFromTimezone } from '../../../utils/formatTime';
import '../../Common/Common.css';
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
        isViewMode,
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

    //정보를 수정하기 위한 로컬 변수화
    const [tmpSpace, setTmpSpace] = React.useState(space);
    const isAdmin = currentUser?.is_system_admin || currentUser?.is_company_admin;

    React.useEffect(() => {
        if (!userPrivacyLevels) return;
        let currentLevel;
   
        //privacy level 콤보 데이터 생성
        const { levels, defaultLevel } = makePrivacyLevelItems(userPrivacyLevels);
        setPrivacyLevels(levels);

        const getPrivacyLevelName = () => {
            const result = levels.filter(level => level.name === space.privacy_level.toLowerCase());
            if (result.length > 0) {
                currentLevel = result[0];
            }
        };

        //신규 생성모드인지 체크
        if ((isOwner || isAdmin) && !tmpSpace.id) {
            //생성모드 진입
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
        } else if ((isOwner || isAdmin) && tmpSpace.id && !isViewMode) {
            //수정모드 진입
            setIsEditMode(true);
            getPrivacyLevelName();
        } else if (isViewMode) {
            //뷰잉 모드 진입
            getPrivacyLevelName();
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
            if (!tmpSpace.id) return;
            //선택된 그룹 목록 가져오기
            const result = await getSpaceGroups(tmpSpace.id);
            if (result.success) {
                setSelectedGroups(result.groupIDs);
                setOriginalGroups(result.groupIDs);
            }
        }
        fetchGroupData();
    }, [isEditMode, tmpSpace.privacy_level]);

    const handleCancelEdit = () => {
        //캔슬모드이면 데이터 되돌리기
        // if (isEditMode) {
        //     setTmpSpace(space);
        //     setMessage(null);
        // }

        // //수정모드 토글
        // setIsEditMode(!isEditMode);
        handleClose();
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
            // setIsEditMode(false);
            // setMessage(null);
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
        <div className="DetailBody">
            <div className="TextBlock">
                <input
                    className="SpaceDetailInput"
                    disabled={!isEditMode}
                    onChange={handleChangeTitle}
                    value={tmpSpace.title}
                    placeholder="Title (*)"
                ></input>
                <input
                    className="Description"
                    disabled={!isEditMode}
                    onChange={handleChangeDesc}
                    value={tmpSpace.description}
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
                    <label>{formatLocaleTimeFromTimezone(tmpSpace.time_created)}</label>
                </div>
                <div>
                    <label className="TextBoldDark">Last Modified</label>
                    <label>
                        {formatLocaleTimeFromTimezone(tmpSpace.time_modified, 'not updated yet')}
                    </label>
                </div>
            </div>
            {!isCreateNew && (
                <div className="UserBlock">
                    <div>
                        <label className="TextBoldDark">Owner</label>
                        <UserAvatar user={tmpSpace.creator} size={40} />
                    </div>
                    <div>
                        <label className="TextBoldDark">Participants</label>
                        <div>
                            {space.users && (
                                <UserAvatarGroup users={tmpSpace.users} size={40} maxCnt={5} />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const renderFooter = (
        <div className="DetailFooter">
            {isOwner && !isCreateNew ? (
                <button className="LargeButton White" onClick={handleCancelEdit}>
                    Cancel
                </button>
            ) : null}
            {isEditMode ? (
                <button className="LargeButton BlueFilled" onClick={handleSave}>
                    {isCreateNew ? 'Create' : 'Save'}
                </button>
            ) : null}
            {!isEditMode && !isDisableJoin ? (
                <button className="LargeButton BlueFilled" onClick={() => handleJoin(tmpSpace.id)}>
                    Join
                </button>
            ) : null}
        </div>
    );

    return (
        <ModalPopup
            isOpen={isOpen}
            title={isCreateNew ? 'Create Space' : isEditMode ? 'Update Space' : 'Space Information'}
            body={renderBody}
            footer={renderFooter}
            handleMessage={message}
            onClose={handleClose}
        />
    );
};

export default SpaceDetail;
